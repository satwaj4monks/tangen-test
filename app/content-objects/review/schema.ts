import { defineObjectType, field } from '@tangen/cms'

export default defineObjectType({
  name: 'review',
  label: 'Review',
  fields: {
    summary: field.textarea({ label: 'Summary' }),
    body: field.richtext({ label: 'Body' }),
    image: field.media({ label: 'Image' }),
    featured: field.boolean({ label: 'Featured' }),
    publishedOn: field.date({ label: 'Published on' }),
    product: field.relation({ label: 'Product', config: { targetType: 'product' } }),
    stars: field.number({ label: 'Stars' }),
  },
})
