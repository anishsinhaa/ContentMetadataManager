export type FieldType =
  | 'text'
  | 'textarea'
  | 'tags'
  | 'select'
  | 'number'
  | 'checkbox'
  | 'date'
  | 'status'

export interface FieldDefinition {
  id: string
  name: string
  label: string
  type: FieldType
  options?: string[]
  required?: boolean
  defaultValue?: any // Optional default value for the field
}

export interface ContentType {
  id: string
  name: string
  description?: string
  fields: FieldDefinition[]
  visibleColumns?: string[] // Field names to show in table view
  copyableFields?: string[] // Field names that should have copy buttons in entry details
}

export interface Entry {
  id: string
  contentTypeId: string
  values: Record<string, any>
  createdAt: string
  updatedAt: string
}

export interface AppData {
  contentTypes: ContentType[]
  entries: Entry[]
}

