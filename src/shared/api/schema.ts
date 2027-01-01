// Generated from the backend by "npm run api:types". Do not edit.
export type paths = Record<string, never>;
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        AccountCapabilities: {
            canManageCatalog: boolean;
        };
        AddKanjiBatchRequest: {
            referenceIds: string[];
        };
        AddReviewCardsBatchRequest: {
            cardType: components["schemas"]["CardType"];
            referenceIds: string[];
        };
        AddToReviewCommand: {
            cardType: components["schemas"]["CardType"];
            /** Format: uuid */
            referenceId: string;
        };
        AnswerDto: {
            prompt: string;
            meaning: string;
            choice: string;
            right: boolean;
            special: boolean;
            /** Format: double */
            responseMs: number;
            /** Format: uuid */
            reviewVocabId: string | null;
        };
        AudioLessonItem: {
            /** Format: uuid */
            id: string;
            title: string;
            level: components["schemas"]["JlptLevel"];
            isHidden: boolean;
        };
        AudioLessonPage: {
            items: components["schemas"]["AudioLessonItem"][];
            /** Format: int32 */
            totalCount: number;
            /** Format: int32 */
            pageNumber: number;
            /** Format: int32 */
            pageSize: number;
        };
        AudioLessonPlayback: {
            audioUrl: string;
            coverUrl: string;
            lyrics: components["schemas"]["LyricLine"][];
        };
        AudioLessonVocab: {
            /** Format: uuid */
            id: string;
            word: string;
            reading: string;
            meaning: string;
        };
        AuthResult: {
            /** Format: uuid */
            userId: string;
            email: string;
            displayName: string;
        };
        BattleDto: {
            /** Format: uuid */
            id: string;
            level: components["schemas"]["JlptLevel"];
            dueOnly: boolean;
            phase: string;
            /** Format: date-time */
            startedAt: string;
            /** Format: int32 */
            limitSeconds: number | null;
            /** Format: int32 */
            remainingMs: number | null;
            health: number[];
            /** Format: int32 */
            combo: number;
            question: components["schemas"]["QuestionDto"] | null;
            answers: components["schemas"]["AnswerDto"][];
        };
        /**
         * Format: int32
         * @enum {integer}
         */
        CardType: CardType;
        CardTypeProgressDto: {
            cardType: components["schemas"]["CardType"];
            /** Format: int64 */
            totalCards: number;
            /** Format: int64 */
            masteredCount: number;
        };
        CatalogImportPreviewResponse: {
            /** Format: int32 */
            totalRows: number;
            /** Format: int32 */
            readyCount: number;
            /** Format: int32 */
            skippedDuplicateCount: number;
            errors: components["schemas"]["CatalogImportRowError"][];
        };
        CatalogImportResponse: {
            /** Format: int32 */
            totalRows: number;
            /** Format: int32 */
            successCount: number;
            /** Format: int32 */
            skippedDuplicateCount: number;
            errors: components["schemas"]["CatalogImportRowError"][];
        };
        CatalogImportRowError: {
            /** Format: int32 */
            rowNumber: number;
            message: string;
        };
        ChangePasswordCommand: {
            currentPassword: string;
            newPassword: string;
        };
        Choice: {
            /** Format: uuid */
            questionId: string;
            /** Format: int32 */
            choiceId: number;
            /** Format: uuid */
            requestId: string;
        };
        CreateGrammarPointCommand: {
            pattern: string;
            meaning: string;
            exampleSentence?: string | null;
            exampleSentenceMeaning?: string | null;
            level: components["schemas"]["JlptLevel"];
        };
        CreateKanjiCommand: {
            character: string;
            onYomi: string;
            kunYomi: string;
            meaning: string;
            /** Format: int32 */
            strokeCount: number;
            level: components["schemas"]["JlptLevel"];
        };
        CreateVocabCommand: {
            word: string;
            reading: string;
            meaning: string;
            exampleSentence?: string | null;
            exampleSentenceMeaning?: string | null;
            level: components["schemas"]["JlptLevel"];
        };
        DueCardDto: {
            /** Format: uuid */
            reviewCardId: string;
            cardType: components["schemas"]["CardType"];
            /** Format: uuid */
            referenceId: string;
            /** Format: int32 */
            repetitions: number;
            /** Format: date-time */
            nextReviewDate: string;
        };
        DuelCommand: {
            action: string;
            code?: string | null;
            level?: components["schemas"]["JlptLevel"] | null;
            /** Format: uuid */
            questionId?: string | null;
            /** Format: int32 */
            choiceId?: number | null;
            /** Format: uuid */
            requestId?: string | null;
            /** Format: int32 */
            limitSeconds?: number | null;
        };
        DuelView: {
            code: string;
            level: components["schemas"]["JlptLevel"];
            /** Format: int32 */
            sequence: number;
            phase: string;
            /** Format: int32 */
            limitSeconds: number | null;
            /** Format: int32 */
            remainingMs: number | null;
            ready: boolean;
            opponentJoined: boolean;
            opponentReady: boolean;
            health: number[];
            /** Format: int32 */
            combo: number;
            /** Format: int32 */
            turns: number;
            lastRight: boolean | null;
            question: components["schemas"]["QuestionDto"] | null;
            answers: components["schemas"]["AnswerDto"][] | null;
        };
        ExternalLinkOffer: {
            ticket: string;
            email: string;
        };
        ExternalSignInOption: {
            provider: string;
            signInUrl: string;
        };
        ExternalSignInRequest: {
            code: string;
            codeVerifier: string;
        };
        ExternalSignInResult: {
            session: components["schemas"]["AuthResult"] | null;
            link: components["schemas"]["ExternalLinkOffer"] | null;
        };
        ForgotPasswordRequest: {
            email: string;
        };
        GrammarPointDto: {
            /** Format: uuid */
            id: string;
            pattern: string;
            meaning: string;
            exampleSentence: string | null;
            exampleSentenceMeaning: string | null;
            level: components["schemas"]["JlptLevel"];
        };
        HeatmapEntryDto: {
            /** Format: date */
            studyDate: string;
            /** Format: int64 */
            reviewCount: number;
            /** Format: int64 */
            gameCount: number;
        };
        /**
         * Format: int32
         * @enum {integer}
         */
        JlptLevel: JlptLevel;
        KanjiDto: {
            /** Format: uuid */
            id: string;
            character: string;
            onYomi: string;
            kunYomi: string;
            meaning: string;
            /** Format: int32 */
            strokeCount: number;
            level: components["schemas"]["JlptLevel"];
        };
        LessonProgress: {
            id: string;
            /** Format: int32 */
            step: number;
            missed: number[];
            /** Format: int32 */
            round: number;
            recap: boolean;
            completed: boolean;
        };
        LessonVisibility: {
            isHidden: boolean;
        };
        LinkExternalLoginCommand: {
            ticket: string;
            password: string;
        };
        LoginCommand: {
            email: string;
            password: string;
        };
        LookupWordResultDto: {
            word: string;
            reading: string;
            meanings: string[];
            isCommon: boolean;
        };
        LyricLine: {
            /** Format: int32 */
            startMs: number;
            text: string;
            links: components["schemas"]["LyricWordLink"][] | null;
            english: string | null;
        };
        LyricWordLink: {
            /** Format: int32 */
            start: number;
            /** Format: int32 */
            length: number;
            word: components["schemas"]["AudioLessonVocab"];
        };
        MockTestAttemptDto: {
            /** Format: uuid */
            id: string;
            cardType: components["schemas"]["CardType"];
            level: components["schemas"]["JlptLevel"];
            /** Format: date-time */
            expiresAt: string;
            /** Format: date-time */
            serverTime: string;
            /** Format: uuid */
            resultId: string | null;
            questions: components["schemas"]["MockTestAttemptQuestionDto"][];
        };
        MockTestAttemptQuestionDto: {
            word: string;
            reading: string;
            choices: string[];
        };
        MockTestHistoryItemDto: {
            /** Format: uuid */
            id: string;
            cardType: components["schemas"]["CardType"];
            level: components["schemas"]["JlptLevel"];
            /** Format: int32 */
            totalQuestions: number;
            /** Format: int32 */
            correctAnswers: number;
            /** Format: double */
            scorePercentage: number;
            /** Format: date-span */
            duration: string;
            /** Format: date-time */
            takenAt: string;
        };
        MockTestQuestionDto: {
            /** Format: uuid */
            vocabId: string;
            word: string;
            reading: string;
            choices: string[];
        };
        MockTestReviewDto: {
            /** Format: uuid */
            id: string;
            cardType: components["schemas"]["CardType"];
            level: components["schemas"]["JlptLevel"];
            /** Format: int32 */
            totalQuestions: number;
            /** Format: int32 */
            correctAnswers: number;
            /** Format: double */
            scorePercentage: number;
            /** Format: date-span */
            duration: string;
            /** Format: date-time */
            takenAt: string;
            questions: components["schemas"]["MockTestReviewQuestionDto"][] | null;
        };
        MockTestReviewQuestionDto: {
            word: string;
            reading: string;
            choices: string[];
            /** Format: int32 */
            selectedChoiceIndex: number | null;
            /** Format: int32 */
            correctChoiceIndex: number;
            /** Format: uuid */
            reviewReferenceId: string | null;
        };
        MockTestTrendDto: {
            /** Format: date */
            takenDate: string;
            cardType: components["schemas"]["CardType"];
            level: components["schemas"]["JlptLevel"];
            /** Format: double */
            averageScore: number;
            /** Format: int64 */
            testCount: number;
        };
        OfferStudyRecommendationsRequest: {
            cardType: components["schemas"]["CardType"];
            level: components["schemas"]["JlptLevel"];
        };
        PagedGrammarPointResult: {
            items: components["schemas"]["GrammarPointDto"][];
            /** Format: int32 */
            totalCount: number;
            /** Format: int32 */
            pageNumber: number;
            /** Format: int32 */
            pageSize: number;
            /** Format: int32 */
            readonly totalPages: number;
        };
        PagedKanjiResult: {
            items: components["schemas"]["KanjiDto"][];
            /** Format: int32 */
            totalCount: number;
            /** Format: int32 */
            pageNumber: number;
            /** Format: int32 */
            pageSize: number;
            /** Format: int32 */
            readonly totalPages: number;
        };
        PagedMockTestHistoryResult: {
            items: components["schemas"]["MockTestHistoryItemDto"][];
            /** Format: int32 */
            totalCount: number;
            /** Format: int32 */
            pageNumber: number;
            /** Format: int32 */
            pageSize: number;
            /** Format: int32 */
            readonly totalPages: number;
        };
        PagedVocabResult: {
            items: components["schemas"]["VocabDto"][];
            /** Format: int32 */
            totalCount: number;
            /** Format: int32 */
            pageNumber: number;
            /** Format: int32 */
            pageSize: number;
            /** Format: int32 */
            readonly totalPages: number;
        };
        PathProgressDto: {
            level: components["schemas"]["JlptLevel"];
            active: string;
            lessons: components["schemas"]["LessonProgress"][];
        };
        PreviewAudioLyrics: {
            lyrics: string;
            vocabIds?: string[] | null;
            englishLyrics?: string | null;
        };
        ProgressStatsResult: {
            cardProgress: components["schemas"]["CardTypeProgressDto"][];
            mockTestTrend: components["schemas"]["MockTestTrendDto"][];
        };
        QuestionDto: {
            /** Format: uuid */
            id: string;
            prompt: string;
            choices: string[];
        };
        RegisterCommand: {
            email: string;
            password: string;
            displayName: string;
        };
        ResetPasswordCommand: {
            token: string;
            newPassword: string;
        };
        ReviewCardAddition: {
            addedIds: string[];
            alreadyAddedIds: string[];
            missingIds: string[];
        };
        /**
         * Format: int32
         * @enum {integer}
         */
        ReviewGrade: ReviewGrade;
        ReviewReminderDto: {
            available: boolean;
            /** Format: int32 */
            hour: number | null;
        };
        SavePathProgressRequest: {
            active: string;
            lessons: components["schemas"]["LessonProgress"][];
        };
        SaveTalkResults: {
            results: components["schemas"]["TalkResult"][];
        };
        SetReviewReminder: {
            /** Format: int32 */
            hour?: number | null;
        };
        SignInMethodsResponse: {
            hasPassword: boolean;
            providers: string[];
        };
        /**
         * Format: int32
         * @enum {integer}
         */
        SignInProvider: SignInProvider;
        StartBattle: {
            level: components["schemas"]["JlptLevel"];
            dueOnly: boolean;
            /** Format: int32 */
            limitSeconds?: number | null;
        };
        StartMockTestAttemptCommand: {
            level: components["schemas"]["JlptLevel"];
            /** Format: int32 */
            questionCount: number;
            cardType: components["schemas"]["CardType"];
        };
        StopReviewReminder: {
            /** Format: uuid */
            token: string;
        };
        StudyCardItem: {
            /** Format: uuid */
            id: string;
            cardType: components["schemas"]["CardType"];
            level: components["schemas"]["JlptLevel"];
            prompt: string;
            meaning: string;
            /** Format: date-time */
            nextReviewDate: string;
            /** Format: date-time */
            lastReviewedAt: string | null;
            isDue: boolean;
        };
        StudyCardPage: {
            items: components["schemas"]["StudyCardItem"][];
            /** Format: int32 */
            totalCount: number;
            /** Format: int32 */
            pageNumber: number;
            /** Format: int32 */
            pageSize: number;
            /** Format: int32 */
            readonly totalPages: number;
        };
        StudyRecommendationDto: {
            /** Format: uuid */
            id: string;
            prompt: string;
            reading: string | null;
            meaning: string;
        };
        SubmitAttemptRequest: {
            selectedChoices: (number | null)[];
        };
        SubmitReviewRequest: {
            grade: components["schemas"]["ReviewGrade"];
            /** Format: uuid */
            requestId?: string | null;
        };
        SubmitReviewResult: {
            /** Format: uuid */
            reviewCardId: string;
            /** Format: int32 */
            intervalDays: number;
            /** Format: date-time */
            nextReviewDate: string;
        };
        TalkResult: {
            id: string;
            /** Format: int32 */
            slips: number;
        };
        TranslationBody: {
            lyrics?: string | null;
        };
        UpdateGrammarPointContentRequest: {
            meaning: string;
            exampleSentence?: string | null;
            exampleSentenceMeaning?: string | null;
        };
        UpdateKanjiContentRequest: {
            meaning: string;
            onYomi?: string | null;
            kunYomi?: string | null;
        };
        UpdateVocabContentRequest: {
            meaning: string;
            exampleSentence?: string | null;
            exampleSentenceMeaning?: string | null;
        };
        VideoLessonItem: {
            /** Format: uuid */
            id: string;
            title: string;
            description: string | null;
            level: components["schemas"]["JlptLevel"];
            isHidden: boolean;
        };
        VideoLessonPage: {
            items: components["schemas"]["VideoLessonItem"][];
            /** Format: int32 */
            totalCount: number;
            /** Format: int32 */
            pageNumber: number;
            /** Format: int32 */
            pageSize: number;
        };
        VideoLessonPlayback: {
            url: string;
            /** Format: date-time */
            expiresAt: string;
        };
        VocabDto: {
            /** Format: uuid */
            id: string;
            word: string;
            reading: string;
            meaning: string;
            exampleSentence: string | null;
            exampleSentenceMeaning: string | null;
            level: components["schemas"]["JlptLevel"];
            hasImage: boolean;
        };
        VocabImageLink: {
            url: string;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type AccountCapabilities = components['schemas']['AccountCapabilities'];
export type AddKanjiBatchRequest = components['schemas']['AddKanjiBatchRequest'];
export type AddReviewCardsBatchRequest = components['schemas']['AddReviewCardsBatchRequest'];
export type AddToReviewCommand = components['schemas']['AddToReviewCommand'];
export type AnswerDto = components['schemas']['AnswerDto'];
export type AudioLessonItem = components['schemas']['AudioLessonItem'];
export type AudioLessonPage = components['schemas']['AudioLessonPage'];
export type AudioLessonPlayback = components['schemas']['AudioLessonPlayback'];
export type AudioLessonVocab = components['schemas']['AudioLessonVocab'];
export type AuthResult = components['schemas']['AuthResult'];
export type BattleDto = components['schemas']['BattleDto'];
export type CardTypeProgressDto = components['schemas']['CardTypeProgressDto'];
export type CatalogImportPreviewResponse = components['schemas']['CatalogImportPreviewResponse'];
export type CatalogImportResponse = components['schemas']['CatalogImportResponse'];
export type CatalogImportRowError = components['schemas']['CatalogImportRowError'];
export type ChangePasswordCommand = components['schemas']['ChangePasswordCommand'];
export type Choice = components['schemas']['Choice'];
export type CreateGrammarPointCommand = components['schemas']['CreateGrammarPointCommand'];
export type CreateKanjiCommand = components['schemas']['CreateKanjiCommand'];
export type CreateVocabCommand = components['schemas']['CreateVocabCommand'];
export type DueCardDto = components['schemas']['DueCardDto'];
export type DuelCommand = components['schemas']['DuelCommand'];
export type DuelView = components['schemas']['DuelView'];
export type ExternalLinkOffer = components['schemas']['ExternalLinkOffer'];
export type ExternalSignInOption = components['schemas']['ExternalSignInOption'];
export type ExternalSignInRequest = components['schemas']['ExternalSignInRequest'];
export type ExternalSignInResult = components['schemas']['ExternalSignInResult'];
export type ForgotPasswordRequest = components['schemas']['ForgotPasswordRequest'];
export type GrammarPointDto = components['schemas']['GrammarPointDto'];
export type HeatmapEntryDto = components['schemas']['HeatmapEntryDto'];
export type KanjiDto = components['schemas']['KanjiDto'];
export type LessonProgress = components['schemas']['LessonProgress'];
export type LessonVisibility = components['schemas']['LessonVisibility'];
export type LinkExternalLoginCommand = components['schemas']['LinkExternalLoginCommand'];
export type LoginCommand = components['schemas']['LoginCommand'];
export type LookupWordResultDto = components['schemas']['LookupWordResultDto'];
export type LyricLine = components['schemas']['LyricLine'];
export type LyricWordLink = components['schemas']['LyricWordLink'];
export type MockTestAttemptDto = components['schemas']['MockTestAttemptDto'];
export type MockTestAttemptQuestionDto = components['schemas']['MockTestAttemptQuestionDto'];
export type MockTestHistoryItemDto = components['schemas']['MockTestHistoryItemDto'];
export type MockTestQuestionDto = components['schemas']['MockTestQuestionDto'];
export type MockTestReviewDto = components['schemas']['MockTestReviewDto'];
export type MockTestReviewQuestionDto = components['schemas']['MockTestReviewQuestionDto'];
export type MockTestTrendDto = components['schemas']['MockTestTrendDto'];
export type OfferStudyRecommendationsRequest = components['schemas']['OfferStudyRecommendationsRequest'];
export type PagedGrammarPointResult = components['schemas']['PagedGrammarPointResult'];
export type PagedKanjiResult = components['schemas']['PagedKanjiResult'];
export type PagedMockTestHistoryResult = components['schemas']['PagedMockTestHistoryResult'];
export type PagedVocabResult = components['schemas']['PagedVocabResult'];
export type PathProgressDto = components['schemas']['PathProgressDto'];
export type PreviewAudioLyrics = components['schemas']['PreviewAudioLyrics'];
export type ProgressStatsResult = components['schemas']['ProgressStatsResult'];
export type QuestionDto = components['schemas']['QuestionDto'];
export type RegisterCommand = components['schemas']['RegisterCommand'];
export type ResetPasswordCommand = components['schemas']['ResetPasswordCommand'];
export type ReviewCardAddition = components['schemas']['ReviewCardAddition'];
export type ReviewReminderDto = components['schemas']['ReviewReminderDto'];
export type SavePathProgressRequest = components['schemas']['SavePathProgressRequest'];
export type SaveTalkResults = components['schemas']['SaveTalkResults'];
export type SetReviewReminder = components['schemas']['SetReviewReminder'];
export type SignInMethodsResponse = components['schemas']['SignInMethodsResponse'];
export type StartBattle = components['schemas']['StartBattle'];
export type StartMockTestAttemptCommand = components['schemas']['StartMockTestAttemptCommand'];
export type StopReviewReminder = components['schemas']['StopReviewReminder'];
export type StudyCardItem = components['schemas']['StudyCardItem'];
export type StudyCardPage = components['schemas']['StudyCardPage'];
export type StudyRecommendationDto = components['schemas']['StudyRecommendationDto'];
export type SubmitAttemptRequest = components['schemas']['SubmitAttemptRequest'];
export type SubmitReviewRequest = components['schemas']['SubmitReviewRequest'];
export type SubmitReviewResult = components['schemas']['SubmitReviewResult'];
export type TalkResult = components['schemas']['TalkResult'];
export type TranslationBody = components['schemas']['TranslationBody'];
export type UpdateGrammarPointContentRequest = components['schemas']['UpdateGrammarPointContentRequest'];
export type UpdateKanjiContentRequest = components['schemas']['UpdateKanjiContentRequest'];
export type UpdateVocabContentRequest = components['schemas']['UpdateVocabContentRequest'];
export type VideoLessonItem = components['schemas']['VideoLessonItem'];
export type VideoLessonPage = components['schemas']['VideoLessonPage'];
export type VideoLessonPlayback = components['schemas']['VideoLessonPlayback'];
export type VocabDto = components['schemas']['VocabDto'];
export type VocabImageLink = components['schemas']['VocabImageLink'];
export type $defs = Record<string, never>;
export enum CardType {
    Vocab = 0,
    Kanji = 1,
    Grammar = 2
}
export enum JlptLevel {
    N1 = 1,
    N2 = 2,
    N3 = 3,
    N4 = 4,
    N5 = 5
}
export enum ReviewGrade {
    Again = 0,
    Hard = 1,
    Good = 2,
    Easy = 3
}
export enum SignInProvider {
    Google = 0,
    GitHub = 1
}
export type operations = Record<string, never>;
