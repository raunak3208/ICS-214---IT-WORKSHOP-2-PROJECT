from typing import List, Dict, Any
import math

class ScoringEngine:
    """Calculate scores and adapt difficulty"""
    
    def __init__(self):
        self.base_points = 10
        self.difficulty_multiplier = 1.5
        self.time_bonus_threshold = 30  # seconds
    
    def calculate_points(self, is_correct: bool, difficulty: int, time_taken: float) -> int:
        """Calculate points for an answer"""
        if not is_correct:
            return 0
        
        points = int(self.base_points * (difficulty / 5))
        
        
        if time_taken < self.time_bonus_threshold:
            time_bonus = int((self.time_bonus_threshold - time_taken) / 10)
            points += time_bonus
        
        return max(points, 5)
    
    def adapt_difficulty(self, current_difficulty: int, is_correct: bool, consecutive_correct: int) -> int:
        """Adapt difficulty based on performance"""
        new_difficulty = current_difficulty
        
        if is_correct:
            # Increase difficulty after 2 consecutive correct
            if consecutive_correct >= 2:
                new_difficulty = min(current_difficulty + 1, 10)
        else:
            # Decrease difficulty after 1 incorrect
            new_difficulty = max(current_difficulty - 1, 1)
        
        return new_difficulty
    
    def get_consecutive_correct(self, answers: List[Dict]) -> int:
        """Get number of consecutive correct answers"""
        if not answers:
            return 0
        
        count = 0
        for answer in reversed(answers):
            if answer['is_correct']:
                count += 1
            else:
                break
        
        return count
    
    def calculate_final_results(self, answers: List[Dict], total_score: int, time_taken: float) -> Dict[str, Any]:
        """Calculate final test results"""
        total_questions = len(answers)
        correct_answers = sum(1 for a in answers if a['is_correct'])
        accuracy = (correct_answers / total_questions * 100) if total_questions > 0 else 0

        iq_score = int(85 + (accuracy / 100) * 60)
        
        # Calculate percentile
        percentile = int((accuracy / 100) * 100)

        category_scores = self._calculate_category_scores(answers)

        strengths, growth_areas = self._identify_strengths_and_weaknesses(category_scores)

        insights = self._generate_insights(iq_score, accuracy, category_scores)
        
        return {
            'iq_score': iq_score,
            'percentile': percentile,
            'accuracy': round(accuracy, 1),
            'total_score': total_score,
            'correct_answers': correct_answers,
            'total_questions': total_questions,
            'time_taken': round(time_taken, 1),
            'average_time_per_question': round(time_taken / total_questions, 1),
            'category_scores': category_scores,
            'strengths': strengths,
            'growth_areas': growth_areas,
            'insights': insights
        }
    
    def _calculate_category_scores(self, answers: List[Dict]) -> Dict[str, int]:
        """Calculate scores by category"""
        categories = {}
        
        for answer in answers:
            category = answer.get('category', 'General')
            
            if category not in categories:
                categories[category] = {'correct': 0, 'total': 0}
            
            categories[category]['total'] += 1
            if answer['is_correct']:
                categories[category]['correct'] += 1
        
        # Convert to percentages
        category_scores = {}
        for category, data in categories.items():
            score = int((data['correct'] / data['total'] * 100)) if data['total'] > 0 else 0
            category_scores[category] = score
        
        return category_scores
    
    def _identify_strengths_and_weaknesses(self, category_scores: Dict[str, int]) -> tuple:
        """Identify strengths and growth areas"""
        if not category_scores:
            return [], []
        
        sorted_categories = sorted(category_scores.items(), key=lambda x: x[1], reverse=True)
        
        strengths = [cat for cat, score in sorted_categories[:2] if score >= 75]
        growth_areas = [cat for cat, score in sorted_categories[-2:] if score < 85]
        
        return strengths, growth_areas
    
    def _generate_insights(self, iq_score: int, accuracy: float, category_scores: Dict[str, int]) -> List[str]:
        """Generate AI insights based on performance"""
        insights = []
        
        if iq_score >= 130:
            insights.append("Exceptional cognitive abilities - you demonstrate superior reasoning and problem-solving skills.")
        elif iq_score >= 115:
            insights.append("Above average intelligence - strong analytical thinking and pattern recognition abilities.")
        elif iq_score >= 100:
            insights.append("Average to above average intelligence - solid cognitive performance across domains.")
        else:
            insights.append("Average intelligence - continue practicing to improve your cognitive skills.")
        
        if accuracy >= 85:
            insights.append("Excellent accuracy - you maintain high precision even with increasing difficulty.")
        elif accuracy >= 70:
            insights.append("Good accuracy - focus on speed to improve your overall performance.")
        
        # Category-specific insights
        for category, score in category_scores.items():
            if score >= 90:
                insights.append(f"Outstanding performance in {category} - this is a key strength.")
            elif score < 60:
                insights.append(f"Consider practicing more {category} exercises to improve in this area.")
        
        return insights[:5]  # Return top 5 insights
