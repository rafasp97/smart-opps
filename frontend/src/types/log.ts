export type LogInput = {
  level: string
  environment: string
  app: string
  value: string
}

export type LogRecord = LogInput & {
  id: string
  result: string
  createdAt: string
}

export type AnalysisResult = {
  input: LogInput
  result: string
  record?: LogRecord
}
