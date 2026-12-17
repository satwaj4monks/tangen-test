import { defineObjectType, field } from '@tangen/cms'

export default defineObjectType({
  name: 'event',
  label: 'Event',
  fields: {
    summary: field.textarea({ label: 'Summary' }),
    body: field.richtext({ label: 'Body' }),
    image: field.media({ label: 'Image' }),
    featured: field.boolean({ label: 'Featured' }),
    publishedOn: field.date({ label: 'Published on' }),
    startsOn: field.date({ label: 'Starts on' }),
    venue: field.relation({ label: 'Venue', config: { targetType: 'location' } }),
  },
})
