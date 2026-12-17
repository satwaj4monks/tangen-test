import { defineObjectType, field } from '@tangen/cms'

export default defineObjectType({
  name: 'product_variant',
  label: 'Product variant',
  fields: {
    summary: field.textarea({ label: 'Summary' }),
    body: field.richtext({ label: 'Body' }),
    image: field.media({ label: 'Image' }),
    featured: field.boolean({ label: 'Featured' }),
    publishedOn: field.date({ label: 'Published on' }),
    product: field.relation({ label: 'Product', config: { targetType: 'product' } }),
    price: field.number({ label: 'Price' }),
    sku: field.text({ label: 'SKU' }),
  },
})
