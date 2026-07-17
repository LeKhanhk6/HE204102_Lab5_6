import { BrowserRouter, Routes, Route } from 'react-router-dom';
import EmployeeList from './components/EmployeeList';
import CreateEmployee from './components/CreateEmployee';
import 'bootstrap/dist/css/bootstrap.min.css';
function App() {
    return (
        <BrowserRouter>
            <Routes>
                 <Route path="/" element={<EmployeeList />} />
                 <Route path="/employee/create" element={<CreateEmployee />} />
            </Routes>
        </BrowserRouter>
    )
}

export default App;