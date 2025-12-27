
import React from 'react';
import { Testimonial } from '../types';
import { Star } from 'lucide-react';

interface Props {
  testimonial: Testimonial;
}

const TestimonialCard: React.FC<Props> = ({ testimonial }) => {
  return (
    <div className="glass p-6 rounded-2xl transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_0_30px_rgba(96,165,250,0.2)] group cursor-default">
      <div className="flex items-center gap-4 mb-4">
        <img src={testimonial.avatar} alt={testimonial.name} className="w-12 h-12 rounded-full border-2 border-blue-500/30 group-hover:border-blue-400" />
        <div>
          <h4 className="font-semibold text-white">{testimonial.name}</h4>
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star 
                key={i} 
                size={14} 
                className={i < Math.floor(testimonial.rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-600"} 
              />
            ))}
            <span className="text-xs text-gray-400 ml-1">{testimonial.rating}</span>
          </div>
        </div>
      </div>
      <p className="text-gray-300 text-sm italic leading-relaxed">"{testimonial.comment}"</p>
    </div>
  );
};

export default TestimonialCard;
