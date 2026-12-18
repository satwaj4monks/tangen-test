import { defineObjectType, field } from '@tangen/cms'

export default defineObjectType({
  name: 'post',
  label: 'Post',
  fields: {
    excerpt: field.textarea({ label: 'Excerpt' }),
    body: field.richtext({ label: 'Body' }),
  },
})
