import { formatLocale, tr } from '@/shared/i18n'
import { computed, onScopeDispose, ref, watch } from 'vue'
import { ApiError, getErrorMessage } from '@/shared/api/http'
import type { DueCard, ReviewGrade } from '@/shared/types/api'
import { newId } from '@/shared/uuid'
import { reviewApi, type DueCardFilters, type ReviewContent } from '../api/review.api'

interface ContentLoad {
  cardId: string
  controller: AbortController
  promise: Promise<ReviewContent>
}

const dateFormat = computed(() => new Intl.DateTimeFormat(formatLocale.value, { dateStyle: 'short', timeStyle: 'short' }))

export function useReviewSession(api: Pick<typeof reviewApi, 'getDue' | 'getContent' | 'submit' | 'undo'> = reviewApi) {
  const appliedFilters = ref<DueCardFilters>({})
  const cards = ref<DueCard[]>([])
  const currentCard = computed(() => cards.value[0])
  const totalCards = ref(0)
  const skippedCards = ref(0)
  const savedGrades = ref<ReviewGrade[]>([])
  const processedCards = computed(() => totalCards.value - cards.value.length)
  const content = ref<ReviewContent | null>(null)
  const contentAttempt = ref(0)
  const queueLoading = ref(false)
  const queueError = ref('')
  const contentError = ref('')
  const submitError = ref('')
  const submitFeedback = ref('')
  const isSubmitting = ref(false)
  const pendingGrade = ref<{ grade: ReviewGrade; requestId: string } | null>(null)
  /** The last saved grade, kept so a slip can be taken back. */
  const lastReview = ref<{ card: DueCard; requestId: string } | null>(null)
  const isUndoing = ref(false)
  /** A grade without an answer may be saved already, so its card and the list have to stay until it is sent again. */
  const canUndo = computed(() => lastReview.value !== null && pendingGrade.value === null
    && !isSubmitting.value && !isUndoing.value && !queueLoading.value)
  const queueRequest = new AbortController()
  let requestedFilters: DueCardFilters = {}
  let upcoming: ContentLoad | undefined

  async function loadDueCards(filters: DueCardFilters = requestedFilters): Promise<void> {
    if (queueLoading.value || isSubmitting.value || isUndoing.value || pendingGrade.value) return
    requestedFilters = filters
    queueLoading.value = true
    queueError.value = ''
    try {
      const dueCards = await api.getDue(filters, queueRequest.signal)
      if (queueRequest.signal.aborted) return
      cards.value = dueCards
      appliedFilters.value = filters
      totalCards.value = dueCards.length
      skippedCards.value = 0
      savedGrades.value = []
      submitFeedback.value = ''
      lastReview.value = null
    } catch (error) {
      if (!queueRequest.signal.aborted) queueError.value = getErrorMessage(error)
    } finally {
      queueLoading.value = false
    }
  }

  function startLoad(card: DueCard): ContentLoad {
    const controller = new AbortController()
    return { cardId: card.reviewCardId, controller, promise: api.getContent(card, controller.signal) }
  }

  function preload(card: DueCard | undefined): void {
    if (!card) return
    const load = startLoad(card)
    upcoming = load
    // A failed preload is dropped so the card gets a fresh request when it is shown.
    load.promise.catch(() => { if (upcoming === load) upcoming = undefined })
  }

  function takePreloaded(card: DueCard | undefined): ContentLoad | undefined {
    const load = upcoming
    upcoming = undefined
    if (load && load.cardId === card?.reviewCardId) return load
    load?.controller.abort()
  }

  watch([currentCard, contentAttempt], async ([card], _, onCleanup) => {
    content.value = null
    contentError.value = ''
    submitError.value = ''
    pendingGrade.value = null
    const preloaded = takePreloaded(card)
    if (!card) return

    const { controller, promise } = preloaded ?? startLoad(card)
    onCleanup(() => controller.abort())
    try {
      const loaded = await promise
      if (controller.signal.aborted) return
      content.value = loaded
      preload(cards.value[1])
    } catch (error) {
      if (controller.signal.aborted) return
      contentError.value = error instanceof ApiError && error.status === 404
        ? tr('Học liệu của thẻ này không còn trong kho.')
        : getErrorMessage(error)
    }
  })

  function retryContent(): void {
    contentAttempt.value += 1
  }

  function skipCard(): void {
    skippedCards.value += 1
    cards.value.shift()
  }

  async function submitGrade(grade: ReviewGrade): Promise<void> {
    const card = currentCard.value
    if (!card || isSubmitting.value || isUndoing.value) return
    if (pendingGrade.value && pendingGrade.value.grade !== grade) return
    isSubmitting.value = true
    submitError.value = ''
    submitFeedback.value = ''
    try {
      pendingGrade.value ??= { grade, requestId: newId() }
      const result = await api.submit(card.reviewCardId, grade, pendingGrade.value.requestId)
      submitFeedback.value = tr('Đã lưu lượt ôn. Ôn lại lúc {0}.', [dateFormat.value.format(new Date(result.nextReviewDate))])
      savedGrades.value.push(grade)
      lastReview.value = { card, requestId: pendingGrade.value.requestId }
      cards.value.shift()
    } catch (error) {
      if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
        pendingGrade.value = null
      }
      if (error instanceof ApiError && error.status === 404) {
        submitFeedback.value = tr('Thẻ này không còn trong bộ ôn.')
        skipCard()
      } else {
        const message = getErrorMessage(error)
        submitError.value = pendingGrade.value
          ? tr('{0} Bấm lại cùng mức chấm để gửi lại lượt ôn.', [message])
          : message
      }
    } finally {
      isSubmitting.value = false
    }
  }

  async function undoLastReview(): Promise<void> {
    const last = lastReview.value
    if (!last || !canUndo.value) return
    isUndoing.value = true
    try {
      await api.undo(last.card.reviewCardId, last.requestId)
      lastReview.value = null
      savedGrades.value.pop()
      cards.value.unshift(last.card)
      submitFeedback.value = tr('Đã hoàn tác. Bạn chấm lại thẻ này nhé.')
    } catch (error) {
      if (error instanceof ApiError && error.status >= 400 && error.status < 500) lastReview.value = null
      submitFeedback.value = tr('Chưa hoàn tác được. {0}', [getErrorMessage(error)])
    } finally {
      isUndoing.value = false
    }
  }

  onScopeDispose(() => {
    queueRequest.abort()
    upcoming?.controller.abort()
  })

  return {
    appliedFilters, currentCard, totalCards, skippedCards, savedGrades, processedCards, content, contentAttempt,
    queueLoading, queueError, contentError, submitError, submitFeedback, isSubmitting, pendingGrade,
    lastReview, isUndoing, canUndo, loadDueCards, retryContent, skipCard, submitGrade, undoLastReview,
  }
}
