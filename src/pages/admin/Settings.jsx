import { useState } from 'react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { HiServer, HiLockClosed, HiBell, HiGlobeAlt } from 'react-icons/hi';
import toast from 'react-hot-toast';

const AdminSettings = () => {
  const [platformName, setPlatformName] = useState('LearnAI');
  const [loading, setLoading] = useState(false);

  const handleSave = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success('Settings saved successfully');
    }, 1000);
  };

  return (
    <div className="max-w-4xl space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">System Settings</h1>
        <p className="text-dark-400">Configure global platform parameters</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Navigation */}
        <div className="md:col-span-1 space-y-2">
          <button className="w-full flex items-center gap-3 p-3 bg-primary-500/10 text-primary-400 rounded-lg border border-primary-500/20">
            <HiGlobeAlt className="w-5 h-5" />
            General
          </button>
          <button className="w-full flex items-center gap-3 p-3 hover:bg-dark-800 text-dark-400 hover:text-white rounded-lg transition-colors">
            <HiLockClosed className="w-5 h-5" />
            Security
          </button>
          <button className="w-full flex items-center gap-3 p-3 hover:bg-dark-800 text-dark-400 hover:text-white rounded-lg transition-colors">
            <HiBell className="w-5 h-5" />
            Notifications
          </button>
          <button className="w-full flex items-center gap-3 p-3 hover:bg-dark-800 text-dark-400 hover:text-white rounded-lg transition-colors">
            <HiServer className="w-5 h-5" />
            System API
          </button>
        </div>

        {/* Content */}
        <div className="md:col-span-2 space-y-6">
          <Card className="p-6">
            <h3 className="font-semibold text-white mb-6">General Configuration</h3>
            <div className="space-y-4">
              <Input 
                label="Platform Display Name" 
                value={platformName} 
                onChange={(e) => setPlatformName(e.target.value)} 
              />
              <div>
                <label className="label">Primary Language</label>
                <select className="input">
                  <option>English (US)</option>
                  <option>Spanish</option>
                  <option>Hindi</option>
                </select>
              </div>
              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="text-white font-medium">Allow Public Registration</p>
                  <p className="text-xs text-dark-500">Enable new users to create accounts without admin approval</p>
                </div>
                <input type="checkbox" defaultChecked className="w-10 h-5 rounded-full bg-dark-700 checked:bg-primary-500 appearance-none cursor-pointer transition-colors relative before:content-[''] before:absolute before:w-4 before:h-4 before:bg-white before:rounded-full before:top-0.5 before:left-0.5 before:transition-transform checked:before:translate-x-5" />
              </div>
              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="text-white font-medium">AI Insights Generation</p>
                  <p className="text-xs text-dark-500">Automatically run AI analysis on student test results</p>
                </div>
                <input type="checkbox" defaultChecked className="w-10 h-5 rounded-full bg-dark-700 checked:bg-primary-500 appearance-none cursor-pointer transition-colors relative before:content-[''] before:absolute before:w-4 before:h-4 before:bg-white before:rounded-full before:top-0.5 before:left-0.5 before:transition-transform checked:before:translate-x-5" />
              </div>
            </div>
            <div className="mt-8 flex justify-end">
              <Button onClick={handleSave} loading={loading}>Save Changes</Button>
            </div>
          </Card>

          <Card className="p-6 border-red-500/20 bg-red-500/5">
            <h3 className="font-semibold text-red-400 mb-2">Danger Zone</h3>
            <p className="text-sm text-dark-500 mb-4">Permanent actions that cannot be undone.</p>
            <div className="flex gap-4">
              <Button variant="outline" className="text-red-400 border-red-500/20 hover:bg-red-500/10">Clear Logs</Button>
              <Button variant="outline" className="text-red-400 border-red-500/20 hover:bg-red-500/10">Maintenance Mode</Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
