import { useNavigate } from 'react-router-dom';

export default function QuickActions() {
  const navigate = useNavigate();

  return (
    <div className="space-y-4">
      <h3 className="text-white font-semibold text-lg">Quick Action</h3>
      <button 
        onClick={() => navigate('/add-crop')}
        className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-4 rounded-xl transition-colors"
      >
        Add Crop
      </button>
      <button 
        onClick={() => navigate('/ai-assistant')}
        className="w-full bg-white hover:bg-gray-100 text-primary font-semibold py-4 rounded-xl transition-colors"
      >
        Ask AI
      </button>
    </div>
  );
}