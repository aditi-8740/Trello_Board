
import { useEffect } from 'react';
import { supabase } from './lib/supabase';

function App() {
  useEffect(() => {
    async function testConnection() {
      const { data, error } = await supabase
        .from('boards')
        .select('*');

      console.log('Data:', data);
      console.log('Error:', error);
    }

    testConnection();
  }, []);

  return <h1>TaskFlow</h1>;
}

export default App;
