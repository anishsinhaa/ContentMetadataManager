import type { FieldDefinition } from './types'

// Presets are now TEMPLATES only, not stored content types
export interface PresetTemplate {
  id: string
  name: string
  description: string
  fields: FieldDefinition[]
}

export const presetTemplates: PresetTemplate[] = [
  {
    id: 'youtube-short',
    name: 'YouTube Short',
    description: 'Short-form vertical video content for YouTube Shorts',
    fields: [
      {
        id: 'title',
        name: 'title',
        label: 'Title',
        type: 'text',
        required: true,
      },
      {
        id: 'overlayTitle',
        name: 'overlayTitle',
        label: 'Overlay Title',
        type: 'text',
      },
      {
        id: 'description',
        name: 'description',
        label: 'Description',
        type: 'textarea',
      },
      {
        id: 'tags',
        name: 'tags',
        label: 'Tags',
        type: 'tags',
      },
      {
        id: 'series',
        name: 'series',
        label: 'Series',
        type: 'select',
        options: ['Gaming Highlights', 'Tutorial Series', 'Daily Vlog', 'Tech Reviews', 'Other'],
      },
      {
        id: 'gameOrTopic',
        name: 'gameOrTopic',
        label: 'Game or Topic',
        type: 'text',
      },
      {
        id: 'platform',
        name: 'platform',
        label: 'Platform',
        type: 'select',
        options: ['YouTube', 'Instagram', 'TikTok', 'Other'],
      },
      {
        id: 'status',
        name: 'status',
        label: 'Status',
        type: 'status',
        options: ['Idea', 'In Progress', 'Ready to Upload', 'Uploaded', 'Archived'],
      },
      {
        id: 'notes',
        name: 'notes',
        label: 'Notes',
        type: 'textarea',
      },
    ],
  },
  {
    id: 'youtube-video',
    name: 'YouTube Video',
    description: 'Long-form video content for YouTube',
    fields: [
      {
        id: 'title',
        name: 'title',
        label: 'Title',
        type: 'text',
        required: true,
      },
      {
        id: 'hook',
        name: 'hook',
        label: 'Hook',
        type: 'text',
      },
      {
        id: 'description',
        name: 'description',
        label: 'Description',
        type: 'textarea',
      },
      {
        id: 'tags',
        name: 'tags',
        label: 'Tags',
        type: 'tags',
      },
      {
        id: 'chapters',
        name: 'chapters',
        label: 'Chapters',
        type: 'textarea',
      },
      {
        id: 'thumbnailIdea',
        name: 'thumbnailIdea',
        label: 'Thumbnail Idea',
        type: 'textarea',
      },
      {
        id: 'platform',
        name: 'platform',
        label: 'Platform',
        type: 'select',
        options: ['YouTube', 'Instagram', 'TikTok', 'Other'],
      },
      {
        id: 'status',
        name: 'status',
        label: 'Status',
        type: 'status',
        options: ['Idea', 'In Progress', 'Ready to Upload', 'Uploaded', 'Archived'],
      },
      {
        id: 'notes',
        name: 'notes',
        label: 'Notes',
        type: 'textarea',
      },
    ],
  },
  {
    id: 'short-form-clip',
    name: 'Short-form Clip',
    description: 'Short video clips for Instagram Reels, TikTok, etc.',
    fields: [
      {
        id: 'title',
        name: 'title',
        label: 'Title',
        type: 'text',
        required: true,
      },
      {
        id: 'caption',
        name: 'caption',
        label: 'Caption',
        type: 'textarea',
      },
      {
        id: 'hashtags',
        name: 'hashtags',
        label: 'Hashtags',
        type: 'tags',
      },
      {
        id: 'audio',
        name: 'audio',
        label: 'Audio',
        type: 'text',
      },
      {
        id: 'platform',
        name: 'platform',
        label: 'Platform',
        type: 'select',
        options: ['YouTube', 'Instagram', 'TikTok', 'Other'],
      },
      {
        id: 'status',
        name: 'status',
        label: 'Status',
        type: 'status',
        options: ['Idea', 'In Progress', 'Ready to Upload', 'Uploaded', 'Archived'],
      },
      {
        id: 'notes',
        name: 'notes',
        label: 'Notes',
        type: 'textarea',
      },
    ],
  },
  {
    id: 'content-idea',
    name: 'Content Idea',
    description: 'General content ideas and planning',
    fields: [
      {
        id: 'title',
        name: 'title',
        label: 'Title',
        type: 'text',
        required: true,
      },
      {
        id: 'type',
        name: 'type',
        label: 'Type',
        type: 'select',
        options: ['Short', 'Long Video', 'Blog', 'Thread', 'Other'],
      },
      {
        id: 'summary',
        name: 'summary',
        label: 'Summary',
        type: 'textarea',
      },
      {
        id: 'status',
        name: 'status',
        label: 'Status',
        type: 'status',
        options: ['Idea', 'In Progress', 'Ready to Upload', 'Uploaded', 'Archived'],
      },
      {
        id: 'notes',
        name: 'notes',
        label: 'Notes',
        type: 'textarea',
      },
    ],
  },
]

