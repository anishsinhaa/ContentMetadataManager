# Custom Content Metadata Manager

A React + TypeScript web application for content creators to store and organize metadata for YouTube Shorts, YouTube long videos, IG Reels, TikTok clips, and generic content ideas.

## What is This?

**Custom Content Metadata Manager** is a client-side application that helps content creators organize and manage metadata for their content across multiple platforms. Create custom content types with flexible field configurations, manage entries with powerful search and filtering, and quickly copy formatted data for platform uploads.

## Main Features

- **User-Defined Content Types**: Create custom content types tailored to your workflow
  - Start from preset templates (YouTube Short, YouTube Video, Short-form Clip, Content Idea)
  - Or build completely custom content types from scratch
  - Configure fields: text, textarea, tags, select, number, checkbox, date, status
  - Mark fields as required
  - Custom options for select/status dropdowns

- **Entry Management**: 
  - Create, edit, view, and delete entries for each content type
  - Dynamic forms that adapt to your content type's field configuration
  - Table view with search (by title) and filter (by status)
  - Click any row to view full entry details
  - Edit and delete actions available in the details view
  - Quick update views count directly from the table (if content type has a "views" field)

- **Entry Details & Copy Helpers**: 
  - View all fields for an entry
  - Quick copy buttons for title, description, and tags
  - "Copy Upload Package" combines title, description, and tags in a formatted string
  - Perfect for pasting into YouTube, Instagram, or TikTok upload forms

- **Local Persistence**: 
  - All data stored in browser localStorage (Phase 1)
  - Data persists across browser sessions
  - No server required - fully client-side

- **Export/Import**: 
  - Export all data as JSON for backup or migration
  - Import JSON files to restore or merge data
  - Data validation ensures imported files match expected format

## Tech Stack

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **CSS Modules** - Scoped component styling
- **localStorage** - Client-side data persistence (Phase 1)

## Application Structure

The app has two main pages:

### 1. Manage Content (Default Page)

The main page where you work with your content:

- **Content Type Cards**: Grid view of all your content types showing name, description, and entry count
- **Entries View**: Click a content type card to see its entries in a table with:
  - Search by title
  - Filter by status
  - Views column (if content type has a "views" field)
  - Update Views action (if content type has a "views" field)
  - Click any row to view full entry details with Edit/Delete buttons

### 2. Configuration

Manage your content types:

- **Add Content Type**: Create new content types
  - Choose a preset template or start from scratch
  - Configure name and description
  - Add/edit/remove fields with full control over field types and options
- **Edit Content Type**: Modify existing content types
- **Delete Content Type**: Remove content types (entries are preserved)

## How It Works

### Creating a Content Type

1. Go to **Configuration** page
2. Click **"Add Content Type"**
3. Enter a name (e.g., "YouTube Shorts - Main Channel")
4. Optionally add a description
5. Choose a preset template from the dropdown (or start from scratch)
6. Customize fields:
   - Edit labels and internal names
   - Change field types
   - Add options for select/status fields
   - Mark fields as required
   - Add or remove fields
7. Click **"Create Content Type"**

### Managing Entries

1. From **Manage Content** page, click a content type card
2. Click **"+ Add Entry"** to create a new entry
3. Fill in the dynamic form based on your content type's fields
4. Click **"Save Entry"**
5. View entries in the table:
   - Search by title
   - Filter by status
   - Click any row to view full entry details
   - From details view: Edit or Delete the entry

### Update Views Feature

If your content type has a **numeric field named "views"** (case-insensitive):

1. A **"Views"** column automatically appears in the entries table
2. An **"Actions"** column appears with an **"Update Views"** button
3. Click **"Update Views"** to open a modal
4. Enter the new view count
5. Click **"Update"** to save

**How to add a views field:**
- Go to Configuration → Edit your content type
- Add a field with:
  - Internal Name: `views`
  - Type: Number
- The views column and update button will automatically appear in your entries table

### Entry Details View

Click any row in the entries table to open the full entry details view, which includes:

- **All Fields**: See all field values in an organized layout
- **Edit Button**: Modify the entry (opens the edit form)
- **Delete Button**: Remove the entry (with confirmation)
- **Copy Helpers**: Quick copy buttons for common fields
  - **Copy Title**: Copies the title field value
  - **Copy Description**: Copies the description field value
  - **Copy Tags**: Copies tags as comma-separated text
  - **Copy Upload Package**: Copies a formatted package:
    ```
    Title: [title]
    
    Description:
    [description]
    
    Tags: [comma-separated tags]
    ```

## Architecture: Phase 1 → Phase 2

### Phase 1 (Current Implementation)

**Storage**: All data is stored in browser `localStorage`
- Fully client-side application
- No backend or database required
- Data is device/browser-specific
- Perfect for single-user workflows

**Storage Abstraction**: The app uses a `StorageAdapter` interface:
- `loadContentTypes()` / `saveContentTypes()`
- `loadEntries()` / `saveEntries()`
- Current implementation: `LocalStorageAdapter`

### Phase 2 (Planned Future Enhancement)

**Backend Integration**: The storage abstraction allows seamless migration to a backend:

1. **Create a new adapter** (e.g., `RemoteStorageAdapter` or `SupabaseAdapter`)
2. **Implement the same `StorageAdapter` interface** with API calls
3. **Swap the adapter** in `src/storage/index.ts`

**Benefits**: Sync data across devices, multi-user collaboration, cloud backup, real-time updates

**Backend Options**: Supabase, Firebase, Custom Node.js + PostgreSQL/MySQL, or any REST API

**No Component Changes Required**: All components use the context (`useApp()` hook), so switching adapters requires zero changes to React components.

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ContentTypeCard.tsx       # Content type card in grid
│   ├── ContentTypeEntries.tsx    # Entries table with filters
│   ├── ContentTypeModal.tsx      # Add/Edit content type modal
│   ├── EntryForm.tsx              # Dynamic entry form
│   ├── FieldInput.tsx             # Dynamic form field renderer
│   ├── UpdateViewsModal.tsx       # Update views count modal
│   └── *.module.css               # Component styles
│
├── pages/              # Page-level components
│   ├── ManageContent.tsx          # Main page with content type cards
│   ├── Configuration.tsx          # Content type management page
│   ├── EntryDetails.tsx           # Entry detail view with copy helpers
│   └── *.module.css               # Page styles
│
├── models/             # TypeScript types and data models
│   ├── types.ts                   # Core type definitions
│   ├── presets.ts                 # Preset templates (not stored by default)
│   └── index.ts                   # Barrel exports
│
├── storage/            # Storage abstraction layer
│   ├── StorageAdapter.ts         # Interface definition
│   ├── LocalStorageAdapter.ts     # Phase 1: localStorage implementation
│   └── index.ts                   # Singleton export
│
├── contexts/           # React context providers
│   └── AppContext.tsx             # Global app state management
│
├── utils/              # Utility functions
│   └── exportImport.ts            # Export/import logic and validation
│
├── App.tsx             # Main app component with navigation
├── main.tsx             # App entry point
└── index.css            # Global styles and CSS variables
```

## Preset Templates

The app includes four preset templates you can use when creating content types:

1. **YouTube Short** - Fields: title, overlayTitle, description, tags, series, gameOrTopic, platform, status, notes
2. **YouTube Video** - Fields: title, hook, description, tags, chapters, thumbnailIdea, platform, status, notes
3. **Short-form Clip** - Fields: title, caption, hashtags, audio, platform, status, notes
4. **Content Idea** - Fields: title, type, summary, status, notes

These are templates only - they are not created automatically. You choose them when creating a new content type.

## Development

### Prerequisites

- Node.js 18+ and npm

### Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The app will be available at `http://localhost:5173` (or the port Vite assigns).

### Running Locally

1. Clone or download this repository
2. Run `npm install` to install dependencies
3. Run `npm run dev` to start the development server
4. Open your browser to the URL shown (typically `http://localhost:5173`)
5. The app starts with zero content types - go to Configuration to create your first one!

## Current Status

**Phase 1 - Complete** ✅

All core features are implemented:
- ✅ User-defined content types with preset templates
- ✅ Full CRUD operations for content types
- ✅ Dynamic form generation based on content type
- ✅ Full CRUD operations for entries
- ✅ Table view with search and status filtering
- ✅ Entry details view with copy helpers
- ✅ Update views feature for tracking video views
- ✅ Export/import functionality with validation
- ✅ Clean two-page navigation (Manage Content / Configuration)
- ✅ Light/dark theme support (respects system preference)

## License

This project is provided as-is for personal use.
