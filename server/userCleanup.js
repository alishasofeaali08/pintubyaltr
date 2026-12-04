import { Listing } from './models/Listing.js'
import { Message } from './models/Message.js'
import { Post } from './models/Post.js'
import { Rating } from './models/Rating.js'
import { Transaction } from './models/Transaction.js'

// Removes a user and everything they own. Used by admin delete and self-delete.
export async function deleteUserAndData(user) {
  const id = String(user._id)
  await Promise.all([
    Listing.deleteMany({ ownerId: id }),
    Post.deleteMany({ userId: id }),
    Message.deleteMany({ $or: [{ senderId: id }, { receiverId: id }] }),
    Rating.deleteMany({ $or: [{ userId: id }, { raterId: id }] }),
    Transaction.deleteMany({ userId: id }),
    user.deleteOne(),
  ])
}
