import { ChevronUp, ChevronDown } from 'lucide-react';

export default function VoteButtons({ score, userVote, onVote, vertical = true }) {
  return (
    <div className={`vote-buttons ${vertical ? 'vertical' : 'horizontal'}`}>
      <button
        className={`vote-btn up ${userVote === 'up' ? 'active' : ''}`}
        onClick={() => onVote('up')}
        aria-label="Upvote"
      >
        <ChevronUp size={18} />
      </button>
      <span className={`vote-score ${score > 0 ? 'positive' : score < 0 ? 'negative' : ''}`}>
        {score}
      </span>
      <button
        className={`vote-btn down ${userVote === 'down' ? 'active' : ''}`}
        onClick={() => onVote('down')}
        aria-label="Downvote"
      >
        <ChevronDown size={18} />
      </button>
    </div>
  );
}
