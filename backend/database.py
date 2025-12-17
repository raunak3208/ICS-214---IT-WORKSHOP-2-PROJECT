import json
import os
from datetime import datetime
from typing import Dict, List, Any
import uuid

class Database:
    """Simple file-based database for storing results"""
    
    def __init__(self, data_dir='data'):
        self.data_dir = data_dir
        self.sessions_file = os.path.join(data_dir, 'sessions.json')
        self.results_file = os.path.join(data_dir, 'results.json')
        
        os.makedirs(data_dir, exist_ok=True)
        
        if not os.path.exists(self.sessions_file):
            self._write_json(self.sessions_file, {})
        if not os.path.exists(self.results_file):
            self._write_json(self.results_file, [])
    
    def create_session(self) -> str:
        """Create a new test session"""
        session_id = str(uuid.uuid4())
        sessions = self._read_json(self.sessions_file)
        
        sessions[session_id] = {
            'created_at': datetime.now().isoformat(),
            'status': 'active'
        }
        
        self._write_json(self.sessions_file, sessions)
        return session_id
    
    def save_results(self, session_id: str, results: Dict[str, Any]) -> None:
        """Save test results"""
        results_data = self._read_json(self.results_file)
        
        result_entry = {
            'session_id': session_id,
            'timestamp': datetime.now().isoformat(),
            **results
        }
        
        results_data.append(result_entry)
        self._write_json(self.results_file, results_data)
        
        sessions = self._read_json(self.sessions_file)
        if session_id in sessions:
            sessions[session_id]['status'] = 'completed'
            self._write_json(self.sessions_file, sessions)
    
    def get_leaderboard(self, limit: int = 50) -> List[Dict]:
        """Get top scores leaderboard"""
        results_data = self._read_json(self.results_file)
        
        # Sort by IQ score descending
        sorted_results = sorted(
            results_data,
            key=lambda x: x.get('iq_score', 0),
            reverse=True
        )
        
        # Return top results with rank
        leaderboard = []
        for idx, result in enumerate(sorted_results[:limit], 1):
            leaderboard.append({
                'rank': idx,
                'session_id': result['session_id'],
                'iq_score': result['iq_score'],
                'accuracy': result['accuracy'],
                'timestamp': result['timestamp']
            })
        
        return leaderboard
    
    def get_user_stats(self, session_id: str) -> Dict[str, Any]:
        """Get statistics for a user session"""
        results_data = self._read_json(self.results_file)
        
        user_results = [r for r in results_data if r['session_id'] == session_id]
        
        if not user_results:
            return {'error': 'No results found'}
        
        latest = user_results[-1]
        
        return {
            'session_id': session_id,
            'latest_score': latest['iq_score'],
            'latest_accuracy': latest['accuracy'],
            'total_tests': len(user_results),
            'average_score': int(sum(r['iq_score'] for r in user_results) / len(user_results)),
            'best_score': max(r['iq_score'] for r in user_results),
            'results': user_results
        }
    
    def _read_json(self, filepath: str) -> Any:
        """Read JSON file"""
        try:
            with open(filepath, 'r') as f:
                return json.load(f)
        except (FileNotFoundError, json.JSONDecodeError):
            return {} if filepath.endswith('sessions.json') else []
    
    def _write_json(self, filepath: str, data: Any) -> None:
        """Write JSON file"""
        with open(filepath, 'w') as f:
            json.dump(data, f, indent=2)
