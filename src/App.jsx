import { useState, useEffect } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { db } from './firebase';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { useParams, useNavigate, Routes, Route } from 'react-router-dom';

// 1. This component handles the actual Editor logic
function TextEditor() {
  const { id } = useParams(); // Get the ID from the URL (e.g., "123")
  const [value, setValue] = useState('');

  useEffect(() => {
    if (!id) return;
    
    // Connect to the specific document ID found in the URL
    const noteRef = doc(db, "notes", id);
    
    const unsubscribe = onSnapshot(noteRef, (snapshot) => {
      if (snapshot.exists()) {
        setValue(snapshot.data().text);
      } else {
        // If the doc doesn't exist yet, we start with empty text
        setValue('');
      }
    });

    return () => unsubscribe();
  }, [id]); // This [id] means "re-run this if the URL changes"

  const handleChange = (content, delta, source, editor) => {
    setValue(content);
    if (source === 'user') {
      const noteRef = doc(db, "notes", id);
      setDoc(noteRef, { text: content });
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>☁️ Document ID: {id}</h1>
      <ReactQuill theme="snow" value={value} onChange={handleChange} />
    </div>
  );
}

// 2. This component redirects users to a random UUID if they land on the home page
function Home() {
  const navigate = useNavigate();
  
  useEffect(() => {
    // Generate a random ID (e.g., "abc-123")
    const randomId = Math.random().toString(36).substring(7);
    navigate(`/documents/${randomId}`);
  }, []);

  return <h2>Creating a new document...</h2>;
}

// 3. The Main App Setup
function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/documents/:id" element={<TextEditor />} />
    </Routes>
  );
}

export default App;