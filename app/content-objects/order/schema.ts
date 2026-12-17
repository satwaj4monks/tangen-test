import { defineObjectType, field } from '@tangen/cms'

export default defineObjectType({
  name: 'order',
  label: 'Order',
  fields: {
    summary: field.textarea({ label: 'Summary' }),
    body: field.richtext({ label: 'Body' }),
    image: field.media({ label: 'Image' }),
    featured: field.boolean({ label: 'Featured' }),
    publishedOn: field.date({ label: 'Published on' }),
    customer: field.relation({ label: 'Customer', config: { targetType: 'customer' } }),
    total: field.number({ label: 'Total' }),
    paid: field.boolean({ label: 'Paid' }),
  },
})
