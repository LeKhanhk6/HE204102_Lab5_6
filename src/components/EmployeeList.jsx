import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Alert, Badge, Button, Card, Col, Container, Form, Row, Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';

export default function EmployeeList() {
    const [employees, setEmployees] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [projects, setProjects] = useState([]);
    const [workons, setWorkons] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDepartments, setSelectedDepartments] = useState([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        const loadData = async () => {
            try {
                const [departmentsRes, employeesRes, projectsRes, workonsRes] = await Promise.all([
                    axios.get("http://localhost:9999/departments"),
                    axios.get("http://localhost:9999/employees"),
                    axios.get("http://localhost:9999/projects"),
                    axios.get("http://localhost:9999/workons")
                ]);

                setDepartments(departmentsRes.data || []);
                setEmployees(employeesRes.data || []);
                setProjects(projectsRes.data || []);
                setWorkons(workonsRes.data || []);
                setError('');
            } catch (err) {
                setDepartments([]);
                setEmployees([]);
                setProjects([]);
                setWorkons([]);
                setError('Không thể kết nối đến json-server. Hãy khởi động server trước.');
            }
        };

        loadData();
    }, []);

    const toggleDepartment = (departmentId) => {
        setSelectedDepartments((prev) =>
            prev.includes(departmentId)
                ? prev.filter((item) => item !== departmentId)
                : [...prev, departmentId]
        );
    };

    const getDepartmentName = (depId) => {
        const department = departments.find((item) => String(item.id) === String(depId));
        return department ? department.depName : 'Unknown';
    };

    const getParticipationText = (employeeId) => {
        const joinedWorkons = workons.filter((item) => String(item.empId) === String(employeeId));

        if (!joinedWorkons.length) {
            return 'Has not participated';
        }

        return joinedWorkons
            .map((item) => {
                const project = projects.find((pro) => String(pro.id) === String(item.proId));
                const projectName = project ? project.proName : 'Unknown project';
                return `${projectName} (${item.workHours} hours)`;
            })
            .join('; ');
    };

    const visibleEmployees = useMemo(() => {
        const search = searchTerm.trim().toLowerCase();

        return [...employees]
            .filter((employee) => {
                const firstName = employee.empName?.firstName || '';
                const lastName = employee.empName?.lastName || '';
                const matchesSearch = !search || firstName.toLowerCase().includes(search) || lastName.toLowerCase().includes(search);
                const matchesDepartment = selectedDepartments.length === 0 || selectedDepartments.includes(String(employee.depId));
                return matchesSearch && matchesDepartment;
            })
            .sort((a, b) => Number(b.empSalary) - Number(a.empSalary));
    }, [employees, searchTerm, selectedDepartments]);

    const handleDelete = async (employeeId) => {
        const confirmed = window.confirm('Bạn có chắc muốn xóa nhân viên này?');
        if (!confirmed) {
            return;
        }

        try {
            await axios.delete(`http://localhost:9999/employees/${employeeId}`);
            setEmployees((prev) => prev.filter((employee) => String(employee.id) !== String(employeeId)));
            setSuccess('Xóa nhân viên thành công.');
            setError('');
        } catch (err) {
            setEmployees((prev) => prev.filter((employee) => String(employee.id) !== String(employeeId)));
            setError('Xóa khỏi giao diện thành công, nhưng API không phản hồi.');
            setSuccess('');
        }
    };

    return (
        <Container fluid style={{ padding: '24px', backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
            <h1 className="mb-4 text-center">EMPLOYEE MANAGEMENT SYSTEM</h1>

            {error && <Alert variant="warning">{error}</Alert>}
            {success && <Alert variant="success">{success}</Alert>}

            <Row>
                <Col md={3}>
                    <Card style={{ borderRadius: '12px' }}>
                        <Card.Body>
                            <Card.Title style={{ fontSize: '18px' }}>Department Filter</Card.Title>
                            <Form>
                                {departments.map((department) => (
                                    <Form.Check
                                        key={department.id}
                                        type="checkbox"
                                        id={`dept-${department.id}`}
                                        label={department.depName}
                                        checked={selectedDepartments.includes(String(department.id))}
                                        onChange={() => toggleDepartment(String(department.id))}
                                        className="mb-2"
                                    />
                                ))}
                            </Form>
                            
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={9}>
                    <Card style={{ borderRadius: '12px' }}>
                        <Card.Body>
                            <div className="d-flex">
                                <Form.Control
                                    type="text"
                                    placeholder="Search by first name or last name"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    style={{ marginBottom: '16px', width: '87%' }}
                                />

                                <Link to="/employee/create" className="ms-4">
                                    <Button variant="primary">Create Employee</Button>
                                </Link>
                            </div>
                           
                            <Table striped bordered hover responsive>
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Full Name</th>
                                        <th>Salary</th>
                                        <th>Gender</th>
                                        <th>Department</th>
                                        <th>Dependents</th>
                                        <th>Projects (Total Hours)</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {visibleEmployees.length > 0 ? (
                                        visibleEmployees.map((employee) => (
                                            <tr key={employee.id}>
                                                <td>{employee.id}</td>
                                                <td>{`${employee.empName?.lastName || ''} ${employee.empName?.firstName || ''}`.trim()}</td>
                                                <td>{Number(employee.empSalary).toLocaleString('vi-VN')} VND</td>
                                                <td>{employee.empGender || 'Unknown'}</td>
                                                <td>{getDepartmentName(employee.depId)}</td>
                                                <td>{employee.dependents?.length || 0} persons</td>
                                                <td style={{ maxWidth: '280px' }}>{getParticipationText(employee.id)}</td>
                                                <td>
                                                    <Button size="md" disabled>Detail</Button>
                                                    <Button variant="danger" size="md" className="ms-2" onClick={() => handleDelete(employee.id)}>
                                                        Delete
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="8" className="text-center">No employees found.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </Table>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
}