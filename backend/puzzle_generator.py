import random
import json
from typing import Dict, List, Any

class PuzzleGenerator:
    """Generate adaptive IQ test questions"""
    
    def __init__(self):
        self.question_bank = self._load_question_bank()
        self.current_questions = {}
    
    def _load_question_bank(self) -> Dict:
        """Load question bank from JSON"""
        return {
            'number_sequences': [
                {
                    'id': 'ns_1',
                    'difficulty': 3,
                    'question': 'What is the next number in the sequence: 2, 6, 18, 54, ?',
                    'options': ['108', '162', '216', '324'],
                    'correct': '162',
                    'category': 'Logical Reasoning'
                },
                {
                    'id': 'ns_2',
                    'difficulty': 5,
                    'question': 'What is the next number: 1, 1, 2, 3, 5, 8, 13, ?',
                    'options': ['19', '20', '21', '22'],
                    'correct': '21',
                    'category': 'Logical Reasoning'
                },
                {
                    'id': 'ns_3',
                    'difficulty': 7,
                    'question': 'What is the next number: 2, 3, 5, 7, 11, 13, ?',
                    'options': ['15', '17', '19', '21'],
                    'correct': '17',
                    'category': 'Logical Reasoning'
                },
            ],
            'pattern_recognition': [
                {
                    'id': 'pr_1',
                    'difficulty': 3,
                    'question': 'Which shape completes the pattern?',
                    'options': ['Circle', 'Square', 'Triangle', 'Pentagon'],
                    'correct': 'Square',
                    'category': 'Pattern Recognition'
                },
                {
                    'id': 'pr_2',
                    'difficulty': 5,
                    'question': 'What comes next in the visual pattern?',
                    'options': ['Option A', 'Option B', 'Option C', 'Option D'],
                    'correct': 'Option B',
                    'category': 'Pattern Recognition'
                },
            ],
            'logic_series': [
                {
                    'id': 'ls_1',
                    'difficulty': 4,
                    'question': 'If all roses are flowers and some flowers fade quickly, then:',
                    'options': ['All roses fade quickly', 'Some roses fade quickly', 'No roses fade quickly', 'Cannot be determined'],
                    'correct': 'Some roses fade quickly',
                    'category': 'Logical Reasoning'
                },
                {
                    'id': 'ls_2',
                    'difficulty': 6,
                    'question': 'Complete the analogy: Cat is to Kitten as Dog is to:',
                    'options': ['Puppy', 'Pup', 'Canine', 'Puppy'],
                    'correct': 'Puppy',
                    'category': 'Verbal Comprehension'
                },
            ],
            'matrix_puzzles': [
                {
                    'id': 'mp_1',
                    'difficulty': 5,
                    'question': 'What is the missing element in the 3x3 matrix?',
                    'options': ['A', 'B', 'C', 'D'],
                    'correct': 'C',
                    'category': 'Spatial Awareness'
                },
                {
                    'id': 'mp_2',
                    'difficulty': 7,
                    'question': 'Find the missing piece in the matrix:',
                    'options': ['Option 1', 'Option 2', 'Option 3', 'Option 4'],
                    'correct': 'Option 3',
                    'category': 'Spatial Awareness'
                },
            ],
            'memory_test': [
                {
                    'id': 'mt_1',
                    'difficulty': 4,
                    'question': 'Recall the pattern you saw earlier:',
                    'options': ['Pattern A', 'Pattern B', 'Pattern C', 'Pattern D'],
                    'correct': 'Pattern B',
                    'category': 'Working Memory'
                },
            ]
        }
    
    def generate_question(self, difficulty: int, question_number: int) -> Dict[str, Any]:
        """Generate a question based on difficulty level"""
        # Select question type
        question_types = list(self.question_bank.keys())
        question_type = random.choice(question_types)
        
        # Filter questions by difficulty (±1 range)
        available = [
            q for q in self.question_bank[question_type]
            if abs(q['difficulty'] - difficulty) <= 1
        ]
        
        if not available:
            available = self.question_bank[question_type]
        
        question = random.choice(available)
        
        # Store for answer checking
        self.current_questions[question['id']] = question
        
        return {
            'id': question['id'],
            'type': question_type.replace('_', ' ').title(),
            'question': question['question'],
            'options': question['options'],
            'difficulty': question['difficulty'],
            'category': question['category']
        }
    
    def check_answer(self, question_id: str, answer: str) -> bool:
        """Check if answer is correct"""
        if question_id not in self.current_questions:
            return False
        
        question = self.current_questions[question_id]
        return question['correct'].lower() == answer.lower()
    
    def get_question_category(self, question_id: str) -> str:
        """Get category of a question"""
        if question_id in self.current_questions:
            return self.current_questions[question_id]['category']
        return 'Unknown'
