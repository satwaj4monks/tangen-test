import { defineObjectType, field } from '@tangen/cms'

export default defineObjectType({
  name: 'job',
  label: 'Job',
  fields: {
    summary: field.textarea({ label: 'Summary' }),
    body: field.richtext({ label: 'Body' }),
    image: field.media({ label: 'Image' }),
    featured: field.boolean({ label: 'Featured' }),
    publishedOn: field.date({ label: 'Published on' }),
    location: field.relation({ label: 'Location', config: { targetType: 'location' } }),
    salary: field.text({ label: 'Salary' }),
  },
})
