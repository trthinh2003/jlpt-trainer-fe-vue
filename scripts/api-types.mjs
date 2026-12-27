import { writeFile } from 'node:fs/promises'
import openapiTS, { astToString } from 'openapi-typescript'

const source = process.argv[2] ?? 'http://localhost:5051/swagger/v1/swagger.json'
const response = await fetch(source).catch(() => null)
if (!response?.ok) {
  console.error(`Không đọc được ${source}. Hãy chạy API của backend ở chế độ Development rồi thử lại.`)
  process.exit(1)
}

// The app only uses the data shapes. The endpoints would make up most of the file.
const nodes = await openapiTS({ ...await response.json(), paths: {} }, {
  enum: true, rootTypes: true, rootTypesNoSchemaPrefix: true, silent: true,
})
const file = new URL('../src/shared/api/schema.ts', import.meta.url)
await writeFile(file, `// Generated from the backend by "npm run api:types". Do not edit.\n${astToString(nodes)}`)
console.log('Đã cập nhật src/shared/api/schema.ts')
