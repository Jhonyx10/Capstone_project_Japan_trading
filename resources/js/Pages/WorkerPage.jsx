import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';


// Reusable form field with floating label support
const FormField = ({ label, id, type = 'text', value, onChange, error, children }) => (
  <div className="relative mb-5">
    {children ? (
      children
    ) : (
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        className="peer w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition placeholder-transparent"
        placeholder=" "
      />
    )}
    <label
      htmlFor={id}
      className="absolute left-3 top-2 text-sm text-gray-500 peer-placeholder-shown:top-2.5 peer-placeholder-shown:text-base transition-all peer-focus:-top-2 peer-focus:text-xs peer-focus:text-indigo-600"
    >
      {label}
    </label>
    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
  </div>
);

export default function WorkerPage({ workers }) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data, setData, post, processing, errors, reset } = useForm({
    name: '',
    email: '',
    password: '',
    role: 'body_builder',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    post(route('workers.store'), {
      onSuccess: () => {
        reset();
        setIsModalOpen(false);
      },
    });
  };

  return (
    <AuthenticatedLayout
      header={
        <motion.h2
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-xl font-semibold leading-tight text-gray-800">
          Workers Management
        </motion.h2>
      }
    >
      <Head title="Workers" />

      <div className="py-8">
        <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">Workers List</h3>
              <button
                onClick={() => setIsModalOpen(true)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Add Worker
              </button>
            </motion.div>

            <div className="p-6">
              {workers.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500">No workers found. Click "Add Worker" to create one.</p>
                </div>
              ) : (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="overflow-x-auto shadow-sm rounded-lg border border-gray-200">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                         <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date Joined</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {workers.map((worker) => (
                        <tr key={worker.id} className="hover:bg-gray-50 odd:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{worker.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{worker.email}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${worker.role === 'body_builder' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                              {worker.role === 'body_builder' ? 'Body Builder' : 'Painter'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{new Date(worker.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex gap-2 items-center">
                              <Link href={route('workers.profile.view', worker.id)} className="px-3 py-1.5 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors">
                                View Profile
                              </Link>
                              <Link href={route('workers.profile.edit', worker.id)} className="px-3 py-1.5 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors">
                                Update Profile
                              </Link>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}

      {isModalOpen && (
        <AnimatePresence>
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            onClick={() => setIsModalOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              className="relative bg-white/90 backdrop-filter backdrop-blur-lg rounded-2xl shadow-2xl max-w-lg w-full mx-4 p-6"
              onClick={e => e.stopPropagation()}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex justify-between items-center mb-6 pb-2 border-b border-gray-200">
                <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-indigo-600">
                  Add New Worker
                </h3>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
  <FormField label="Name" id="name" type="text" value={data.name} onChange={e => setData('name', e.target.value)} error={errors.name} />
  <FormField label="Email" id="email" type="email" value={data.email} onChange={e => setData('email', e.target.value)} error={errors.email} />
  <FormField label="Password" id="password" type="password" value={data.password} onChange={e => setData('password', e.target.value)} error={errors.password} />
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
    <select value={data.role} onChange={e => setData('role', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
      <option value="body_builder">Body Builder</option>
      <option value="painter">Painter</option>
    </select>
    {errors.role && <p className="text-red-500 text-sm mt-1">{errors.role}</p>}
  </div>
  <div className="flex gap-3 pt-4">
    <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">Cancel</button>
    <button type="submit" disabled={processing} className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50">{processing ? 'Adding...' : 'Add Worker'}</button>
  </div>
</form>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      )}
    </AuthenticatedLayout>
  );
}
