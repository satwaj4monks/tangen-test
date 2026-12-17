import { defineObjectType, field } from '@tangen/cms'

export default defineObjectType({
  name: 'category',
  label: 'Category',
  fields: {
    summary: field.textarea({ label: 'Summary' }),
    body: field.richtext({ label: 'Body' }),
    image: field.media({ label: 'Image' }),
    featured: field.boolean({ label: 'Featured' }),
    publishedOn: field.date({ label: 'Published on' }),
  },
})
