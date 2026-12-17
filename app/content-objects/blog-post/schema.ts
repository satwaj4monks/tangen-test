import { defineObjectType, field } from '@tangen/cms'

export default defineObjectType({
  name: 'blog-post',
  label: 'Blog post',
  fields: {
    summary: field.textarea({ label: 'Summary' }),
    body: field.richtext({ label: 'Body' }),
    image: field.media({ label: 'Image' }),
    featured: field.boolean({ label: 'Featured' }),
    publishedOn: field.date({ label: 'Published on' }),
    author: field.relation({ label: 'Author', config: { targetType: 'author' } }),
    category: field.relation({ label: 'Category', config: { targetType: 'category' } }),
    readingMinutes: field.number({ label: 'Reading minutes' }),
  },
})
