import { useEffect, useState } from 'react';
import axios from 'axios';
import { Alert, Button, Card, Col, Container, Form, Row } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const API_BASE = 'http://localhost:9999';

export default function CreateEmployee() {
    const navigate = useNavigate();
    const [departments, setDepartments] = useState([]);
    const [formData, setFormData] = useState({
        empName: { firstName: '', lastName: '' },
        empSalary: '',
        empGender: 'Male',
        empBirthdate: '',
        depId: '',
        supervisorId: null,
        dependents: []
    });
    const [errors, setErrors] = useState({});
    const [success, setSuccess] = useState('');
    const [apiError, setApiError] = useState('');

    useEffect(() => {
        const loadDepartments = async () => {
            try {
                const response = await axios.get(`${API_BASE}/departments`);
                setDepartments(response.data || []);
                setApiError('');
            } catch (err) {
                setApiError('Không thể tải danh sách phòng ban từ json-server.');
            }
        };

        loadDepartments();
    }, []);

    const validateField = (name, value) => {
        switch (name) {
            case 'firstName':
            case 'lastName':
                if (!value || !value.trim()) {
                    return 'This field is required.';
                }
                break;
            case 'empSalary':
                if (!value || value <= 0) {
                    return 'Salary must be greater than 0.';
                }
                break;
            case 'depId':
                if (!value) {
                    return 'Please select a department.';
                }
                break;
            default:
                break;
        }
        return '';
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === 'firstName' || name === 'lastName') {
            setFormData((prev) => ({
                ...prev,
                empName: { ...prev.empName, [name]: value }
            }));
        } else if (name === 'empSalary') {
            setFormData((prev) => ({ ...prev, empSalary: Number(value) }));
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }));
        }

        setErrors((prev) => ({ ...prev, [name]: '' }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const newErrors = {};
        const firstNameError = validateField('firstName', formData.empName.firstName);
        const lastNameError = validateField('lastName', formData.empName.lastName);
        const salaryError = validateField('empSalary', formData.empSalary);
        const depError = validateField('depId', formData.depId);

        if (firstNameError) newErrors.firstName = firstNameError;
        if (lastNameError) newErrors.lastName = lastNameError;
        if (salaryError) newErrors.empSalary = salaryError;
        if (depError) newErrors.depId = depError;

        setErrors(newErrors);
        if (Object.keys(newErrors).length > 0) {
            return;
        }

        try {
            const payload = {
                ...formData,
                empName: {
                    firstName: formData.empName.firstName.trim(),
                    lastName: formData.empName.lastName.trim()
                },
                empSalary: Number(formData.empSalary),
                supervisorId: null,
                dependents: []
            };

            await axios.post(`${API_BASE}/employees`, payload);
            setSuccess('Employee created successfully.');
            setApiError('');
            setTimeout(() => navigate('/'), 1000);
        } catch (err) {
            setSuccess('');
            setApiError('Không thể lưu nhân viên. Vui lòng kiểm tra json-server.');
        }
    };

    return (
        <Container style={{ padding: '24px', maxWidth: '700px' }}>
            <Card style={{ borderRadius: '12px' }}>
                <Card.Body>
                    <h3 className="mb-3">Create New Employee</h3>
                    {success && <Alert variant="success">{success}</Alert>}
                    {apiError && <Alert variant="danger">{apiError}</Alert>}
                    <Form onSubmit={handleSubmit}>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>First Name</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="firstName"
                                        value={formData.empName.firstName}
                                        onChange={handleChange}
                                        isInvalid={!!errors.firstName}
                                    />
                                    <Form.Control.Feedback type="invalid">{errors.firstName}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Last Name</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="lastName"
                                        value={formData.empName.lastName}
                                        onChange={handleChange}
                                        isInvalid={!!errors.lastName}
                                    />
                                    <Form.Control.Feedback type="invalid">{errors.lastName}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>

                        <Form.Group className="mb-3">
                            <Form.Label>Salary</Form.Label>
                            <Form.Control
                                type="number"
                                name="empSalary"
                                value={formData.empSalary}
                                onChange={handleChange}
                                isInvalid={!!errors.empSalary}
                            />
                            <Form.Control.Feedback type="invalid">{errors.empSalary}</Form.Control.Feedback>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Gender</Form.Label>
                            <Form.Select name="empGender" value={formData.empGender} onChange={handleChange}>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                            </Form.Select>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Birthdate</Form.Label>
                            <Form.Control type="date" name="empBirthdate" value={formData.empBirthdate} onChange={handleChange} />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Department</Form.Label>
                            <Form.Select name="depId" value={formData.depId} onChange={handleChange} isInvalid={!!errors.depId}>
                                <option value="">Select department</option>
                                {departments.map((department) => (
                                    <option key={department.id} value={department.id}>
                                        {department.depName}
                                    </option>
                                ))}
                            </Form.Select>
                            <Form.Control.Feedback type="invalid">{errors.depId}</Form.Control.Feedback>
                        </Form.Group>

                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                            <Button variant="secondary" type="button" onClick={() => navigate('/')}>
                                Cancel
                            </Button>
                            <Button variant="primary" type="submit">
                                Save
                            </Button>
                        </div>
                    </Form>
                </Card.Body>
            </Card>
        </Container>
    );
}