import { formatDate } from '../utils/format';
import Rating from './Rating';

export default function ReviewList({ reviews }) {
  if (reviews.length === 0) return <p className="muted">No reviews yet.</p>;

  return (
    <ul className="reviews">
      {reviews.map((review) => (
        <li key={review.id} className="card review">
          <div className="review-head">
            <strong>{review.title}</strong>
            <Rating value={review.rating} />
          </div>
          <p>{review.comment}</p>
          <p className="muted small">
            {formatDate(review.createdAt)}
            {review.verifiedPurchase && ' · Verified purchase'}
          </p>
        </li>
      ))}
    </ul>
  );
}
