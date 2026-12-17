import { defineObjectType, field } from '@tangen/cms'

export default defineObjectType({
  name: 'product',
  label: 'Product',
  fields: {
    summary: field.textarea({ label: 'Summary' }),
    body: field.richtext({ label: 'Body' }),
    image: field.media({ label: 'Image' }),
    featured: field.boolean({ label: 'Featured' }),
    publishedOn: field.date({ label: 'Published on' }),
    price: field.number({ label: 'Price' }),
    stock: field.number({ label: 'Stock' }),
    sku: field.text({ label: 'SKU' }),
    category: field.relation({ label: 'Category', config: { targetType: 'category' } }),
  },
})
