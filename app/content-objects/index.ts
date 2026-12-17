import blogPost from './blog_post/schema'
import author from './author/schema'
import category from './category/schema'
import tag from './tag/schema'
import page from './page/schema'
import product from './product/schema'
import productVariant from './product_variant/schema'
import order from './order/schema'
import customer from './customer/schema'
import review from './review/schema'
import faq from './faq/schema'
import testimonial from './testimonial/schema'
import event from './event/schema'
import job from './job/schema'
import caseStudy from './case_study/schema'
import teamMember from './team_member/schema'
import location from './location/schema'
import newsletter from './newsletter/schema'
import landingPage from './landing_page/schema'
import mediaGallery from './media_gallery/schema'
import { defineSchema } from '@tangen/cms'

// Add your content types here.
// Example:
// import { Post } from './post'
// export default defineSchema({ types: [Post] })

export default defineSchema({ types: [blogPost, author, category, tag, page, product, productVariant, order, customer, review, faq, testimonial, event, job, caseStudy, teamMember, location, newsletter, landingPage, mediaGallery] })
