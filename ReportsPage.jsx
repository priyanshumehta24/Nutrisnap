import { useState, useEffect } from 'react';
import {
  Box,
  Heading,
  Text,
  VStack,
  SimpleGrid,
  Card,
  CardBody,
  Button,
  Badge,
  Spinner,
  Alert,
  AlertIcon,
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { uploadAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ReportsPage = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    fetchAllReports();
  }, []);

  const fetchAllReports = async () => {
    try {
      setLoading(true);
      const allReports = await uploadAPI.getRecentReports();
      setReports(allReports);
    } catch (err) {
      setError('Failed to load reports');
      console.error('Reports fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const viewReport = (reportId) => {
    navigate(`/report/${reportId}`);
  };

  if (loading) return <Spinner size="xl" mt={8} />;
  if (error) return <Alert status="error"><AlertIcon />{error}</Alert>;

  return (
    <Box maxW="6xl" mx="auto" p={8}>
      <Heading mb={6}>Your Medical Reports</Heading>
      
      {reports.length === 0 ? (
        <Text textAlign="center" color="gray.500" py={8}>
          No reports yet. Upload your first medical report to get started!
        </Text>
      ) : (
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
          {reports.map((report) => (
            <Card key={report._id} variant="outline" _hover={{ shadow: 'md' }}>
              <CardBody>
                <VStack spacing={3} align="stretch">
                  <Text fontWeight="bold" noOfLines={1}>
                    {report.filename}
                  </Text>
                  
                  <Badge 
                    colorScheme={
                      report.status === 'analyzed' ? 'green' : 
                      report.status === 'processing' ? 'blue' : 'orange'
                    }
                    alignSelf="start"
                  >
                    {report.status}
                  </Badge>
                  
                  <Text fontSize="sm" color="gray.600">
                    Uploaded: {new Date(report.uploadedAt).toLocaleDateString()}
                  </Text>
                  
                  {report.analysis?.summary && (
                    <Text fontSize="sm" noOfLines={3}>
                      {report.analysis.summary}
                    </Text>
                  )}
                  
                  <Button
                    colorScheme="blue"
                    size="sm"
                    onClick={() => viewReport(report._id)}
                    isDisabled={report.status !== 'analyzed'}
                  >
                    {report.status === 'analyzed' ? 'View Analysis' : 'Processing...'}
                  </Button>
                </VStack>
              </CardBody>
            </Card>
          ))}
        </SimpleGrid>
      )}
    </Box>
  );
};

export default ReportsPage;