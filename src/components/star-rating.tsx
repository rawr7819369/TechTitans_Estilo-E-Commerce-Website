'use client';

import { useState } from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StarRatingProps {
  count?: number;
  value?: number;
  onChange?: (rating: number) => void;
  size?: number;
  color?: string;
  hoverColor?: string;
  isEditable?: boolean;
  className?: string;
}

export function StarRating({
  count = 5,
  value = 0,
  onChange,
  size = 24,
  color = 'text-muted-foreground/30',
  hoverColor = 'text-primary',
  isEditable = true,
  className,
}: StarRatingProps) {
  const [hover, setHover] = useState<number | null>(null);
  const [internalValue, setInternalValue] = useState(value);

  const stars = Array.from({ length: count }, (_, i) => i + 1);

  const handleClick = (rating: number) => {
    if (isEditable) {
      setInternalValue(rating);
      if (onChange) {
        onChange(rating);
      }
    }
  };

  const handleMouseEnter = (rating: number) => {
    if (isEditable) {
      setHover(rating);
    }
  };

  const handleMouseLeave = () => {
    if (isEditable) {
      setHover(null);
    }
  };

  const displayValue = isEditable ? hover || internalValue : value;

  return (
    <div className={cn('flex items-center gap-1', isEditable && 'cursor-pointer', className)}>
      {stars.map((starValue) => (
        <button
          type="button"
          key={starValue}
          onClick={() => handleClick(starValue)}
          onMouseEnter={() => handleMouseEnter(starValue)}
          onMouseLeave={handleMouseLeave}
          className={cn('bg-transparent border-none p-0', {
            'cursor-default': !isEditable,
          })}
          disabled={!isEditable}
          aria-label={`Rate ${starValue} star${starValue > 1 ? 's' : ''}`}
        >
          <Star
            className={cn('transition-colors', displayValue >= starValue ? hoverColor : color)}
            style={{ width: size, height: size }}
            fill={displayValue >= starValue ? 'currentColor' : 'none'}
          />
        </button>
      ))}
    </div>
  );
}
