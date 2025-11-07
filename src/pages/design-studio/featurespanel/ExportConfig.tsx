import { DesignConfig } from './types';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { useState, useEffect } from 'react';
import axios from 'axios';

interface ExportConfigProps {
    config: DesignConfig;
}

interface ProjectData {
    id: number;
    title: string;
    name?: string;
    client: string;
    customerName?: string;
    type: string;
    projectType?: string;
    dueDate?: string;
    due_date?: string;
    progress: number;
    status: string;
    assignee: string;
    assignTo?: string;
    description?: string;
    address?: string;
    lastModified?: string;
    budget?: string;
    priority?: string;
    teamSize?: number;
    tasks?: number;
    completedTasks?: number;
    tasksCount?: number;
    startDate?: string;
    member?: {
        email?: string;
        name?: string;
    };
}

export default function ExportConfig({ config }: ExportConfigProps) {
    const [projectData, setProjectData] = useState<ProjectData | null>(null);
    const [loadingProject, setLoadingProject] = useState(false);

    // Fetch project data from URL parameter
    useEffect(() => {
        const fetchProjectData = async () => {
            try {
                const params = new URLSearchParams(window.location.search);
                const projectId = params.get('projectId') || params.get('id');
                
                if (projectId) {
                    setLoadingProject(true);
                    const response = await axios.get(`/api/projects/${projectId}`);
                    
                    if (response.data.success && response.data.project) {
                        setProjectData(response.data.project);
                    }
                }
            } catch (error) {
                console.error('Error fetching project data for PDF:', error);
            } finally {
                setLoadingProject(false);
            }
        };

        fetchProjectData();
    }, []);

    const generateQuotationPDF = () => {
        const doc = new jsPDF();
        
        // Add company logos placeholders with better positioning
        doc.setFontSize(10);
        doc.text('Customer Company Logo', 20, 25);
        doc.rect(15, 15, 40, 20);
        doc.text('LOGO', 35, 26, { align: 'center' });
        
        doc.text('Our Company Logo', 150, 25);
        doc.rect(145, 15, 40, 20);
        doc.text('LOGO', 165, 26, { align: 'center' });
        
        // Add quotation title with real project data
        doc.setFontSize(18);
        const projectTitle = projectData ? 
            `${config.shape.roofType} for ${projectData.title || projectData.name || 'Project'}` : 
            `${config.shape.roofType} for Test Test`;
        doc.text(projectTitle, 105, 50, { align: 'center' });
        
        // Add customer details section
        doc.setFontSize(12);
        doc.text('CUSTOMER DETAILS:', 20, 70);
        doc.line(20, 72, 100, 72);
        
        doc.setFontSize(10);
        // Customer details with real data
        const customerName = projectData?.client || projectData?.customerName || '';
        const customerParts = customerName.split(' ');
        const firstName = customerParts[0] || '';
        const lastName = customerParts.slice(1).join(' ') || '';
        
        doc.text('First Name:', 20, 80);
        doc.text(firstName, 50, 80);
        doc.line(50, 80, 100, 80);
        
        doc.text('Last Name:', 20, 90);
        doc.text(lastName, 50, 90);
        doc.line(50, 90, 100, 90);
        
        doc.text('Site Address:', 20, 100);
        doc.text(projectData?.address || '', 50, 100);
        doc.line(50, 100, 100, 100);
        
        doc.text('Email:', 20, 110);
        doc.text(projectData?.member?.email || '', 50, 110);
        doc.line(50, 110, 100, 110);
        
        doc.text('Phone:', 20, 120);
        doc.text('', 50, 120); // Can be added to project data later
        doc.line(50, 120, 100, 120);
        
        doc.text('Project ID:', 20, 130);
        doc.text(projectData?.id?.toString() || '', 50, 130);
        doc.line(50, 130, 100, 130);
        
        // Add job details section
        doc.setFontSize(12);
        doc.text('JOB DETAILS:', 120, 70);
        doc.line(120, 72, 190, 72);
        
        doc.setFontSize(10);
        doc.text('Project Type:', 120, 80);
        doc.text(projectData?.type || projectData?.projectType || 'Residential', 150, 80);
        doc.line(150, 80, 190, 80);
        
        doc.text('Job Name (Cust Ref):', 120, 90);
        doc.text(projectData?.title || projectData?.name || '', 150, 90);
        doc.line(150, 90, 190, 90);
        
        doc.text('Status:', 120, 100);
        doc.text(projectData?.status || 'Planning', 150, 100);
        doc.line(150, 100, 190, 100);
        
        doc.text('Priority:', 120, 110);
        doc.text(projectData?.priority || 'Medium', 150, 110);
        doc.line(150, 110, 190, 110);
        
        doc.text('Start Date:', 120, 120);
        doc.text(projectData?.startDate || '', 150, 120);
        doc.line(150, 120, 190, 120);
        
        doc.text('Due Date:', 120, 130);
        doc.text(projectData?.dueDate || projectData?.due_date || '', 150, 130);
        doc.line(150, 130, 190, 130);
        
        doc.text('Progress:', 120, 140);
        doc.text(`${projectData?.progress || 0}%`, 150, 140);
        doc.line(150, 140, 190, 140);
        
        doc.text('Assigned To:', 120, 150);
        doc.text(projectData?.assignee || projectData?.assignTo || 'Unassigned', 150, 150);
        doc.line(150, 150, 190, 150);
        
        doc.text('Team Size:', 120, 160);
        doc.text(projectData?.teamSize?.toString() || '0', 150, 160);
        doc.line(150, 160, 190, 160);
        
        doc.text('Tasks:', 120, 170);
        doc.text(`${projectData?.completedTasks || 0}/${projectData?.tasksCount || 0}`, 150, 170);
        doc.line(150, 170, 190, 170);
        
        doc.text('Description:', 120, 180);
        doc.text(projectData?.description || '', 150, 180);
        doc.line(150, 180, 190, 180);
        
        // Add quotation breakdown
        doc.setFontSize(12);
        doc.text('QUOTATION:', 20, 200);
        doc.line(20, 202, 100, 202);
        
        doc.setFontSize(10);
        doc.text('Materials:', 20, 210);
        doc.text('', 50, 210); // Can be calculated from design config
        doc.line(50, 210, 100, 210);
        
        doc.text('Installation:', 20, 220);
        doc.text('', 50, 220); // Can be calculated from design config
        doc.line(50, 220, 100, 220);
        
        doc.text('SUPPLY ONLY:', 20, 230);
        doc.text(projectData?.budget || '', 50, 230);
        doc.line(50, 230, 100, 230);
        
        doc.text('+ Packing and Delivery:', 20, 240);
        doc.text('', 50, 240); // Can be calculated
        doc.line(50, 240, 100, 240);
        
        doc.text('+ GST:', 20, 250);
        doc.text('', 50, 250); // Can be calculated
        doc.line(50, 250, 100, 250);
        
        doc.text('TOTAL (inc-GST):', 20, 260);
        doc.text('', 50, 260); // Can be calculated
        doc.line(50, 260, 100, 260);
        
        doc.text('Extra fees may apply if specified time drop is required.', 20, 270);
        
        // Add 3D view QR code placeholder
        doc.text('3D VIEW QR CODE:', 120, 200);
        doc.rect(120, 210, 40, 40);
        doc.text('QR Code', 140, 230, { align: 'center' });
        
        // Add payment structure
        doc.text('PAYMENT STRUCTURE:', 120, 260);
        doc.text('Final: 100%', 120, 270);
        
        // Add contract acceptance
        doc.text('CONTRACT ACCEPTANCE:', 20, 290);
        doc.text('I agree to the terms and conditions:', 20, 300);
        doc.text('Print Name: _________________', 20, 310);
        doc.text('Signature: _________________', 20, 320);
        doc.text('Date: _________________', 20, 330);
        
        // Add colour summary with actual design config data
        doc.text('COLOUR SUMMARY:', 120, 290);
        doc.text(`Fascia: ${config.beams?.fascia?.color || 'TBA'}`, 120, 300);
        doc.text(`Purlin: ${config.beams?.purlins?.color || 'TBA'}`, 120, 310);
        doc.text(`Rafter: ${config.beams?.rafters?.color || 'TBA'}`, 120, 320);
        doc.text(`Downpipe: ${config.gutters?.downpipe?.color || 'TBA'}`, 120, 330);
        doc.text(`Column: ${config.beams?.posts?.color || 'TBA'}`, 120, 340);
        doc.text(`Roof: ${config.roofing?.color || 'TBA'}`, 120, 350);
        doc.text(`Gutter: ${config.gutters?.color || 'TBA'}`, 120, 360);
        doc.text(`Wall: ${config.wall?.color || 'TBA'}`, 120, 370);
        
        // Add notes
        doc.text('NOTES:', 20, 350);
        doc.line(20, 352, 100, 352);
        doc.line(20, 362, 100, 362);
        doc.line(20, 372, 100, 372);
        
        return doc;
    };

    const generateJobSummaryPDF = () => {
        const doc = new jsPDF();
        
        // Add title
        doc.setFontSize(20);
        doc.text('JOB SUMMARY 1', 105, 30, { align: 'center' });
        
        // Add job details section
        doc.setFontSize(12);
        doc.text('JOB DETAILS:', 20, 50);
        doc.line(20, 52, 100, 52);
        
        doc.setFontSize(10);
        doc.text('Job #:', 20, 60);
        doc.text(projectData?.id?.toString() || '', 40, 60);
        doc.line(40, 60, 100, 60);
        
        doc.text('Customer:', 20, 70);
        doc.text(projectData?.client || projectData?.customerName || '', 40, 70);
        doc.line(40, 70, 100, 70);
        
        doc.text('Distributor:', 20, 80);
        doc.text(projectData?.assignee || projectData?.assignTo || '', 40, 80);
        doc.line(40, 80, 100, 80);
        
        doc.text('Site Address:', 20, 90);
        doc.text(projectData?.address || '', 40, 90);
        doc.line(40, 90, 100, 90);
        
        doc.text('Phone:', 20, 100);
        doc.text('', 40, 100); // Can be added to project data later
        doc.line(40, 100, 100, 100);
        
        doc.text('Email:', 20, 110);
        doc.text(projectData?.member?.email || '', 40, 110);
        doc.line(40, 110, 100, 110);
        
        doc.text('Project Type:', 20, 120);
        doc.text(projectData?.type || projectData?.projectType || 'Residential', 40, 120);
        doc.line(40, 120, 100, 120);
        
        doc.text('Status:', 20, 130);
        doc.text(projectData?.status || 'Planning', 40, 130);
        doc.line(40, 130, 100, 130);
        
        doc.text('Priority:', 20, 140);
        doc.text(projectData?.priority || 'Medium', 40, 140);
        doc.line(40, 140, 100, 140);
        
        doc.text('Progress:', 20, 150);
        doc.text(`${projectData?.progress || 0}%`, 40, 150);
        doc.line(40, 150, 100, 150);
        
        doc.text('Start Date:', 20, 160);
        doc.text(projectData?.startDate || '', 40, 160);
        doc.line(40, 160, 100, 160);
        
        doc.text('Due Date:', 20, 170);
        doc.text(projectData?.dueDate || projectData?.due_date || '', 40, 170);
        doc.line(40, 170, 100, 170);
        
        doc.text('Budget:', 20, 180);
        doc.text(projectData?.budget || '', 40, 180);
        doc.line(40, 180, 100, 180);
        
        doc.text('Tasks:', 20, 190);
        doc.text(`${projectData?.completedTasks || 0}/${projectData?.tasksCount || 0}`, 40, 190);
        doc.line(40, 190, 100, 190);
        
        // Add site details section
        doc.setFontSize(12);
        doc.text('SITE DETAILS:', 20, 210);
        doc.line(20, 212, 100, 212);
        
        doc.setFontSize(10);
        doc.text('Attachment: Not Attached (freestanding)', 20, 220);
        
        // Add existing structures section
        doc.text('EXISTING STRUCTURES:', 20, 240);
        doc.line(20, 242, 100, 242);
        
        doc.text('Frame Type: Timber Frame - Brick Veneer', 20, 250);
        doc.text('Roof Type: Sheet', 20, 260);
        doc.text('Eave Width: 600mm', 20, 270);
        doc.text('Eave Height: 2400mm', 20, 280);
        
        // Add flat roof specifications section
        doc.setFontSize(12);
        doc.text('1. Flat Roof:', 120, 50);
        doc.line(120, 52, 190, 52);
        
        // Add layout diagram placeholder
        doc.rect(120, 60, 70, 50);
        doc.setFontSize(10);
        doc.text('Layout Diagram', 155, 85, { align: 'center' });
        
        // Add colours section
        doc.text('Colours:', 120, 120);
        doc.line(120, 122, 190, 122);
        
        doc.text(`Roof sheet: ${config.roofing?.color || 'TBA'}`, 120, 130);
        doc.text(`Beams: ${config.beams?.fascia?.color || 'TBA'}`, 120, 140);
        doc.text(`Columns: ${config.beams?.posts?.color || 'TBA'}`, 120, 150);
        doc.text(`Gutter: ${config.gutters?.color || 'TBA'}`, 120, 160);
        doc.text(`Downpipes: ${config.gutters?.downpipe?.color || 'TBA'}`, 120, 170);
        
        // Add specifications section
        const length = config.shape?.dimensions?.length || 0;
        const width = config.shape?.dimensions?.width || 0;
        const height = config.shape?.dimensions?.height || 0;
        
        doc.text(`Nominal Size: ${length}mm x ${width}mm`, 120, 190);
        doc.text(`Pitching Height: ${height}mm`, 120, 200);
        doc.text(`Roofing: ${config.roofing?.roofsheet || 'TBA'} (${config.roofing?.span || 'TBA'}) @ ${config.roof?.pitch || 0}° forwards`, 120, 210);
        
        // Add beams & posts section
        doc.text('Beams & Posts:', 120, 230);
        doc.line(120, 232, 190, 232);
        
        doc.text(`Fascia: ${config.beams?.fascia?.type || 'TBA'}`, 120, 240);
        doc.text(`Purlin: ${config.beams?.purlins?.color || 'TBA'}`, 120, 250);
        doc.text(`Rafter: ${config.beams?.rafters?.type || 'TBA'}`, 120, 260);
        doc.text(`Posts: ${config.beams?.posts?.type || 'TBA'}`, 120, 270);
        
        // Add gutters & downpipes section
        doc.text(`Gutters & Downpipes: ${config.gutters?.type || 'TBA'} with ${config.gutters?.downpipe?.type || 'TBA'}`, 120, 290);
        
        return doc;
    };

    const generateLayoutPlanPDF = () => {
        const doc = new jsPDF('landscape');
        
        // Add title
        doc.setFontSize(20);
        doc.text('LAYOUT - FULL PLAN LAYOUT', 150, 30, { align: 'center' });
        
        // Add main structure outline
        doc.rect(30, 50, 250, 120);
        
        // Add internal grid lines
        doc.line(30, 110, 280, 110); // Horizontal center line
        doc.line(155, 50, 155, 170); // Vertical center line
        
        // Add section dividers
        doc.line(125, 50, 125, 170); // Left section divider
        doc.line(185, 50, 185, 170); // Right section divider
        
        // Add labels
        doc.setFontSize(10);
        doc.text('R1 - 108 Box Beam (4923mm)', 155, 45, { align: 'center' });
        doc.text('F1 - 108 Box Beam (3502mm)', 155, 175, { align: 'center' });
        doc.text('F3 - 158 Box Beam (786mm)', 155, 185, { align: 'center' });
        doc.text('F2 - 108 Box Beam (3892mm)', 155, 195, { align: 'center' });
        
        // Add edge labels
        doc.text('Timber Fascia (BK26 @ 900mm cts)', 30, 45);
        doc.text('Existing Gutter', 280, 45);
        doc.text('Quad Gutter Vic', 280, 175);
        doc.text('Cant 310 Deck (No Foot Traffic) (5063mm)', 155, 35, { align: 'center' });
        
        // Add dimensions
        doc.text('8000', 30, 200, { align: 'center' });
        doc.text('5124', 15, 110, { align: 'center' });
        doc.text('5000', 295, 110, { align: 'center' });
        
        // Add notes
        doc.text('108 beam to be replaced with 158 beam', 200, 25);
        doc.text('DP', 30, 170);
        
        // Add page info
        doc.text('Full Plan Layout', 150, 210, { align: 'center' });
        doc.text('Page 3', 280, 210);
        
        return doc;
    };

    const generateIsometricPDF = () => {
        const doc = new jsPDF('landscape');
        
        // Add title
        doc.setFontSize(20);
        doc.text('LAYOUT - ISOMETRIC IMAGES', 150, 30, { align: 'center' });
        
        // Add isometric 1
        doc.rect(30, 50, 100, 80);
        doc.text('Isometric 1', 80, 45, { align: 'center' });
        
        // Draw simple isometric structure 1
        doc.line(40, 120, 80, 80); // Left post
        doc.line(120, 120, 80, 80); // Right post
        doc.line(40, 120, 120, 120); // Base
        doc.rect(35, 75, 90, 10); // Roof
        
        // Add isometric 2
        doc.rect(150, 50, 100, 80);
        doc.text('Isometric 2', 200, 45, { align: 'center' });
        
        // Draw simple isometric structure 2
        doc.line(160, 120, 200, 80); // Left post
        doc.line(240, 120, 200, 80); // Right post
        doc.line(160, 120, 240, 120); // Base
        doc.rect(155, 75, 90, 10); // Roof
        
        // Add page info
        doc.text('Page 4', 280, 210);
        
        return doc;
    };

    const generateElevationPDF = () => {
        const doc = new jsPDF('landscape');
        
        // Add title
        doc.setFontSize(20);
        doc.text('LAYOUT - ELEVATION IMAGES', 150, 30, { align: 'center' });
        
        // Add left elevation
        doc.rect(30, 50, 100, 80);
        doc.text('Left Elevation', 80, 45, { align: 'center' });
        
        // Draw left elevation
        doc.line(40, 120, 40, 60); // Left post
        doc.line(40, 120, 120, 120); // Base
        doc.rect(35, 55, 90, 10); // Roof beam
        doc.line(40, 60, 120, 60); // Roof line
        
        // Add right elevation
        doc.rect(150, 50, 100, 80);
        doc.text('Right Elevation', 200, 45, { align: 'center' });
        
        // Draw right elevation
        doc.line(240, 120, 240, 60); // Right post
        doc.line(160, 120, 240, 120); // Base
        doc.rect(155, 55, 90, 10); // Roof beam
        doc.line(160, 60, 240, 60); // Roof line
        
        // Add page info
        doc.text('Page 5', 280, 210);
        
        return doc;
    };

    const generateAreaElevationsPDF = () => {
        const doc = new jsPDF();
        
        // Add title
        doc.setFontSize(20);
        doc.text('LAYOUT - AREA ELEVATIONS', 105, 30, { align: 'center' });
        
        // Add front elevation
        doc.text('Area 1 - Flat Roof Front Elevation', 105, 50, { align: 'center' });
        
        // Draw front elevation structure
        doc.rect(30, 70, 150, 40);
        doc.line(30, 90, 180, 90); // Roof line
        
        // Add posts
        doc.rect(35, 100, 10, 20); // Left post
        doc.rect(85, 100, 10, 20); // Center post
        doc.rect(135, 100, 10, 20); // Right post
        
        // Add dimensions
        doc.text('2622', 25, 110);
        doc.text('3000', 185, 110);
        doc.text('8000', 105, 125, { align: 'center' });
        
        // Add labels
        doc.text('Timber Fascia (BK26 @ 900mm cts)', 30, 65);
        doc.text('Existing Gutter', 180, 65);
        doc.text('Quad Gutter Vic', 180, 125);
        doc.text('Cant 310 Deck (No Foot Traffic) (5063mm)', 105, 60, { align: 'center' });
        doc.text('108 beam to be replaced with 158 beam', 200, 80);
        doc.text('DP', 30, 125);
        
        // Add page info
        doc.text('Page 6', 190, 280);
        
        return doc;
    };

    const generateLeftElevationPDF = () => {
        const doc = new jsPDF();
        
        // Add title
        doc.setFontSize(20);
        doc.text('LAYOUT - AREA ELEVATIONS', 105, 30, { align: 'center' });
        
        // Add left elevation title
        doc.text('Area 1 - Flat Roof Left Elevation', 105, 50, { align: 'center' });
        
        // Draw left elevation structure
        doc.line(30, 200, 30, 80); // Left wall
        doc.line(30, 200, 180, 200); // Base
        doc.rect(25, 75, 160, 10); // Roof beam
        doc.line(30, 80, 180, 80); // Roof line
        
        // Add post
        doc.rect(170, 180, 10, 20); // Right post
        
        // Add dimensions
        doc.text('2°', 25, 70); // Roof pitch
        doc.text('5000', 105, 210, { align: 'center' }); // Length
        doc.text('3000', 25, 140); // Left height
        doc.text('2622', 185, 140); // Right height
        
        // Add page info
        doc.text('Page 7', 190, 280);
        
        return doc;
    };

    const handleExport = async () => {
        try {
            // Export everything as a single multi-page PDF
            await exportAllAsSinglePdf(`${config.shape.roofType}_Full_Package.pdf`);
            alert('Single PDF generated successfully!');
        } catch (error) {
            console.error('Error generating PDFs:', error);
            alert('Error generating PDFs. Please check the console for details.');
        }
    };

    const handleExportFlatRoof = () => {
        try {
            // Generate flat roof specific PDFs
            const quotationPDF = generateQuotationPDF();
            const jobSummaryPDF = generateJobSummaryPDF();
            const layoutPlanPDF = generateLayoutPlanPDF();
            const isometricPDF = generateIsometricPDF();
            const elevationPDF = generateElevationPDF();
            const areaElevationsPDF = generateAreaElevationsPDF();
            const leftElevationPDF = generateLeftElevationPDF();
            
            // Save with flat roof naming
            quotationPDF.save('Flat_Roof_Quotation.pdf');
            jobSummaryPDF.save('Flat_Roof_JobSummary.pdf');
            layoutPlanPDF.save('Flat_Roof_LayoutPlan.pdf');
            isometricPDF.save('Flat_Roof_IsometricViews.pdf');
            elevationPDF.save('Flat_Roof_Elevations.pdf');
            areaElevationsPDF.save('Flat_Roof_AreaElevations.pdf');
            leftElevationPDF.save('Flat_Roof_LeftElevation.pdf');
            
            alert('Flat Roof PDFs have been generated successfully!');
        } catch (error) {
            console.error('Error generating Flat Roof PDFs:', error);
            alert('Error generating Flat Roof PDFs. Please check the console for details.');
        }
    };

    const handleExportGableRoof = () => {
        try {
            // Generate gable roof specific PDFs
            const quotationPDF = generateQuotationPDF();
            const jobSummaryPDF = generateJobSummaryPDF();
            const layoutPlanPDF = generateLayoutPlanPDF();
            const isometricPDF = generateIsometricPDF();
            const elevationPDF = generateElevationPDF();
            const areaElevationsPDF = generateAreaElevationsPDF();
            const leftElevationPDF = generateLeftElevationPDF();
            
            // Save with gable roof naming
            quotationPDF.save('Gable_Roof_Quotation.pdf');
            jobSummaryPDF.save('Gable_Roof_JobSummary.pdf');
            layoutPlanPDF.save('Gable_Roof_LayoutPlan.pdf');
            isometricPDF.save('Gable_Roof_IsometricViews.pdf');
            elevationPDF.save('Gable_Roof_Elevations.pdf');
            areaElevationsPDF.save('Gable_Roof_AreaElevations.pdf');
            leftElevationPDF.save('Gable_Roof_LeftElevation.pdf');
            
            alert('Gable Roof PDFs have been generated successfully!');
        } catch (error) {
            console.error('Error generating Gable Roof PDFs:', error);
            alert('Error generating Gable Roof PDFs. Please check the console for details.');
        }
    };

    // Function to generate design changes table for PDF
    const generateDesignChangesTable = async (doc: any, projectId: number | undefined) => {
        if (!projectId) {
            doc.setFontSize(10);
            doc.text('No project ID available for design changes tracking.', 20, 80);
            return;
        }

        try {
            // Fetch design changes from API
            const response = await fetch(`/api/design-changes/summary-for-pdf?project_id=${projectId}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                }
            });

            const result = await response.json();

            if (result.success && result.data.length > 0) {
                let yPosition = 80;
                doc.setFontSize(12);
                doc.text('DESIGN CHANGES SUMMARY:', 20, yPosition);
                yPosition += 15;

                // Table headers
                doc.setFontSize(8);
                doc.text('Component', 20, yPosition);
                doc.text('Change Type', 60, yPosition);
                doc.text('Field', 100, yPosition);
                doc.text('Old Value', 130, yPosition);
                doc.text('New Value', 160, yPosition);
                doc.text('Date', 190, yPosition);
                yPosition += 10;

                // Draw header line
                doc.line(20, yPosition, 200, yPosition);
                yPosition += 5;

                // Add changes data
                result.data.forEach((group: any) => {
                    group.changes.forEach((change: any) => {
                        if (yPosition > 250) {
                            // Add new page if needed
                            doc.addPage();
                            yPosition = 30;
                        }

                        doc.setFontSize(7);
                        doc.text(change.field_name || '', 20, yPosition);
                        doc.text(group.change_type || '', 60, yPosition);
                        doc.text(change.field_name || '', 100, yPosition);
                        doc.text(String(change.old_value || ''), 130, yPosition);
                        doc.text(String(change.new_value || ''), 160, yPosition);
                        doc.text(new Date(change.change_timestamp).toLocaleDateString(), 190, yPosition);
                        yPosition += 8;
                    });
                });

                // Add summary statistics
                yPosition += 10;
                doc.setFontSize(10);
                doc.text(`Total Changes: ${result.data.reduce((sum: number, group: any) => sum + group.count, 0)}`, 20, yPosition);
                doc.text(`Components Modified: ${result.data.length}`, 20, yPosition + 10);
            } else {
                doc.setFontSize(10);
                doc.text('No design changes recorded for this project.', 20, 80);
                doc.text('All changes are tracked automatically when you modify the 3D model.', 20, 90);
                doc.text('Make some changes and save to see them appear here.', 20, 100);
            }
        } catch (error) {
            console.error('Error fetching design changes:', error);
            doc.setFontSize(10);
            doc.text('Error loading design changes data.', 20, 80);
        }
    };

    const exportAllAsSinglePdf = async (fileName: string) => {
        const doc = new jsPDF();

        // Page 1: Quotation (Portrait)
        // (reuse drawing from generateQuotationPDF)
        // Add company logos placeholders with better positioning
        doc.setFontSize(10);
        doc.text('Customer Company Logo', 20, 25);
        doc.rect(15, 15, 40, 20);
        doc.text('LOGO', 35, 26, { align: 'center' });
        doc.text('Our Company Logo', 150, 25);
        doc.rect(145, 15, 40, 20);
        doc.text('LOGO', 165, 26, { align: 'center' });
        // Title with real project data
        doc.setFontSize(18);
        const projectTitle = projectData ? 
            `${config.shape.roofType} for ${projectData.title || projectData.name || 'Project'}` : 
            `${config.shape.roofType} for Test Test`;
        doc.text(projectTitle, 105, 50, { align: 'center' });
        // Customer details
        doc.setFontSize(12);
        doc.text('CUSTOMER DETAILS:', 20, 70);
        doc.line(20, 72, 100, 72);
        doc.setFontSize(10);
        // Customer details with real data
        const customerName = projectData?.client || projectData?.customerName || '';
        const customerParts = customerName.split(' ');
        const firstName = customerParts[0] || '';
        const lastName = customerParts.slice(1).join(' ') || '';
        
        doc.text('First Name:', 20, 80); doc.text(firstName, 50, 80); doc.line(50, 80, 100, 80);
        doc.text('Last Name:', 20, 90); doc.text(lastName, 50, 90); doc.line(50, 90, 100, 90);
        doc.text('Site Address:', 20, 100); doc.text(projectData?.address || '', 50, 100); doc.line(50, 100, 100, 100);
        doc.text('Suburb:', 20, 110); doc.text('', 50, 110); doc.line(50, 110, 100, 110);
        doc.text('State:', 20, 120); doc.text('', 50, 120); doc.line(50, 120, 100, 120);
        doc.text('Phone:', 20, 130); doc.text('', 50, 130); doc.line(50, 130, 100, 130);
        // Job details
        doc.setFontSize(12);
        doc.text('JOB DETAILS:', 120, 70); doc.line(120, 72, 190, 72);
        doc.setFontSize(10);
        doc.text('Email:', 120, 80); doc.text('', 150, 80); doc.line(150, 80, 190, 80);
        doc.text('Job Name (Cust Ref):', 120, 90); doc.text(projectData?.title || projectData?.name || '', 150, 90); doc.line(150, 90, 190, 90);
        doc.text('Wind:', 120, 100); doc.text('', 150, 100); doc.line(150, 100, 190, 100);
        doc.text('Delivery Notes:', 120, 110); doc.text(projectData?.description || '', 150, 110); doc.line(150, 110, 190, 110);
        // Quotation
        doc.setFontSize(12);
        doc.text('QUOTATION:', 20, 150); doc.line(20, 152, 100, 152);
        doc.setFontSize(10);
        doc.text('Materials:', 20, 160); doc.text('', 50, 160); doc.line(50, 160, 100, 160);
        doc.text('Installation:', 20, 170); doc.text('', 50, 170); doc.line(50, 170, 100, 170);
        doc.text('SUPPLY ONLY:', 20, 180); doc.text(projectData?.budget || '', 50, 180); doc.line(50, 180, 100, 180);
        doc.text('+ Packing and Delivery:', 20, 190); doc.text('', 50, 190); doc.line(50, 190, 100, 190);
        doc.text('+ GST:', 20, 200); doc.text('', 50, 200); doc.line(50, 200, 100, 200);
        doc.text('TOTAL (inc-GST):', 20, 210); doc.text('', 50, 210); doc.line(50, 210, 100, 210);
        doc.text('Extra fees may apply if specified time drop is required.', 20, 220);
        // QR + Payment
        doc.text('3D VIEW QR CODE:', 120, 150); doc.rect(120, 160, 40, 40); doc.text('QR Code', 140, 180, { align: 'center' });
        doc.text('PAYMENT STRUCTURE:', 120, 210); doc.text('Final: 100%', 120, 220);
        // Contract + Colours + Notes
        doc.text('CONTRACT ACCEPTANCE:', 20, 240); doc.text('I agree to the terms and conditions:', 20, 250);
        doc.text('Print Name: _________________', 20, 260); doc.text('Signature: _________________', 20, 270); doc.text('Date: _________________', 20, 280);
        doc.text('COLOUR SUMMARY:', 120, 240);
        doc.text(`Fascia: ${config.beams?.fascia?.color || 'TBA'}`, 120, 250); 
        doc.text(`Purlin: ${config.beams?.purlins?.color || 'TBA'}`, 120, 260); 
        doc.text(`Rafter: ${config.beams?.rafters?.color || 'TBA'}`, 120, 270);
        doc.text(`Downpipe: ${config.gutters?.downpipe?.color || 'TBA'}`, 120, 280); 
        doc.text(`Column: ${config.beams?.posts?.color || 'TBA'}`, 120, 290); 
        doc.text(`Roof: ${config.roofing?.color || 'TBA'}`, 120, 300);
        doc.text(`Flashing: TBA`, 120, 310); 
        doc.text(`Gutter: ${config.gutters?.color || 'TBA'}`, 120, 320);
        doc.text('NOTES:', 20, 320); doc.line(20, 322, 100, 322); doc.line(20, 332, 100, 332); doc.line(20, 342, 100, 342);

        // Page 2: Job Summary (Portrait)
        doc.addPage();
        doc.setFontSize(20); doc.text('JOB SUMMARY 1', 105, 30, { align: 'center' });
        doc.setFontSize(12); doc.text('JOB DETAILS:', 20, 50); doc.line(20, 52, 100, 52);
        doc.setFontSize(10);
        doc.text('Job #:', 20, 60); doc.text(projectData?.id?.toString() || '', 40, 60); doc.line(40, 60, 100, 60);
        doc.text('Customer:', 20, 70); doc.text(projectData?.client || projectData?.customerName || '', 40, 70); doc.line(40, 70, 100, 70);
        doc.text('Distributor:', 20, 80); doc.text(projectData?.assignee || projectData?.assignTo || '', 40, 80); doc.line(40, 80, 100, 80);
        doc.text('Site Address:', 20, 90); doc.text(projectData?.address || '', 40, 90); doc.line(40, 90, 100, 90);
        doc.text('Phone:', 20, 100); doc.text('', 40, 100); doc.line(40, 100, 100, 100);
        doc.setFontSize(12); doc.text('SITE DETAILS:', 20, 120); doc.line(20, 122, 100, 122);
        doc.setFontSize(10); doc.text('Attachment: Not Attached (freestanding)', 20, 130);
        doc.text('EXISTING STRUCTURES:', 20, 150); doc.line(20, 152, 100, 152);
        doc.text('Frame Type: Timber Frame - Brick Veneer', 20, 160);
        doc.text('Roof Type: Sheet', 20, 170);
        doc.text('Eave Width: 600mm', 20, 180);
        doc.text('Eave Height: 2400mm', 20, 190);
        doc.setFontSize(12); doc.text('1. Flat Roof:', 120, 50); doc.line(120, 52, 190, 52);
        doc.rect(120, 60, 70, 50); doc.setFontSize(10); doc.text('Layout Diagram', 155, 85, { align: 'center' });
        doc.text('Colours:', 120, 120); doc.line(120, 122, 190, 122);
        doc.text(`Roof sheet: ${config.roofing?.color || 'TBA'}`, 120, 130); 
        doc.text(`Beams: ${config.beams?.fascia?.color || 'TBA'}`, 120, 140); 
        doc.text(`Columns: ${config.beams?.posts?.color || 'TBA'}`, 120, 150);
        doc.text(`Gutter: ${config.gutters?.color || 'TBA'}`, 120, 160); 
        doc.text(`Downpipes: ${config.gutters?.downpipe?.color || 'TBA'}`, 120, 170);
        const length = config.shape?.dimensions?.length || 0;
        const width = config.shape?.dimensions?.width || 0;
        const height = config.shape?.dimensions?.height || 0;
        
        doc.text(`Nominal Size: ${length}mm x ${width}mm`, 120, 190);
        doc.text(`Pitching Height: ${height}mm`, 120, 200);
        doc.text(`Roofing: ${config.roofing?.roofsheet || 'TBA'} (${config.roofing?.span || 'TBA'}) @ ${config.roof?.pitch || 0}° forwards`, 120, 210);
        doc.text('Beams & Posts:', 120, 230); doc.line(120, 232, 190, 232);
        doc.text(`Fascia: ${config.beams?.fascia?.type || 'TBA'}`, 120, 240);
        doc.text(`Purlin: ${config.beams?.purlins?.color || 'TBA'}`, 120, 250);
        doc.text(`Rafter: ${config.beams?.rafters?.type || 'TBA'}`, 120, 260);
        doc.text(`Posts: ${config.beams?.posts?.type || 'TBA'}`, 120, 270);
        doc.text(`Gutters & Downpipes: ${config.gutters?.type || 'TBA'} with ${config.gutters?.downpipe?.type || 'TBA'}`, 120, 290);

        // Page 3: Layout Plan (Landscape)
        doc.addPage('a4', 'landscape');
        doc.setFontSize(20); doc.text('LAYOUT - FULL PLAN LAYOUT', 150, 30, { align: 'center' });
        doc.rect(30, 50, 250, 120);
        doc.line(30, 110, 280, 110);
        doc.line(155, 50, 155, 170);
        doc.line(125, 50, 125, 170);
        doc.line(185, 50, 185, 170);
        doc.setFontSize(10);
        doc.text('R1 - 108 Box Beam (4923mm)', 155, 45, { align: 'center' });
        doc.text('F1 - 108 Box Beam (3502mm)', 155, 175, { align: 'center' });
        doc.text('F3 - 158 Box Beam (786mm)', 155, 185, { align: 'center' });
        doc.text('F2 - 108 Box Beam (3892mm)', 155, 195, { align: 'center' });
        doc.text('Timber Fascia (BK26 @ 900mm cts)', 30, 45);
        doc.text('Existing Gutter', 280, 45);
        doc.text('Quad Gutter Vic', 280, 175);
        doc.text('Cant 310 Deck (No Foot Traffic) (5063mm)', 155, 35, { align: 'center' });
        doc.text('8000', 30, 200, { align: 'center' });
        doc.text('5124', 15, 110, { align: 'center' });
        doc.text('5000', 295, 110, { align: 'center' });
        doc.text('108 beam to be replaced with 158 beam', 200, 25);
        doc.text('DP', 30, 170);
        doc.text('Full Plan Layout', 150, 210, { align: 'center' });
        doc.text('Page 3', 280, 210);

        // Page 4: Isometric Images (Landscape)
        doc.addPage('a4', 'landscape');
        doc.setFontSize(20); doc.text('LAYOUT - ISOMETRIC IMAGES', 150, 30, { align: 'center' });
        doc.rect(30, 50, 100, 80); doc.text('Isometric 1', 80, 45, { align: 'center' });
        doc.line(40, 120, 80, 80); doc.line(120, 120, 80, 80); doc.line(40, 120, 120, 120); doc.rect(35, 75, 90, 10);
        doc.rect(150, 50, 100, 80); doc.text('Isometric 2', 200, 45, { align: 'center' });
        doc.line(160, 120, 200, 80); doc.line(240, 120, 200, 80); doc.line(160, 120, 240, 120); doc.rect(155, 75, 90, 10);
        doc.text('Page 4', 280, 210);

        // Page 5: Elevation Images (Landscape)
        doc.addPage('a4', 'landscape');
        doc.setFontSize(20); doc.text('LAYOUT - ELEVATION IMAGES', 150, 30, { align: 'center' });
        doc.rect(30, 50, 100, 80); doc.text('Left Elevation', 80, 45, { align: 'center' });
        doc.line(40, 120, 40, 60); doc.line(40, 120, 120, 120); doc.rect(35, 55, 90, 10); doc.line(40, 60, 120, 60);
        doc.rect(150, 50, 100, 80); doc.text('Right Elevation', 200, 45, { align: 'center' });
        doc.line(240, 120, 240, 60); doc.line(160, 120, 240, 120); doc.rect(155, 55, 90, 10); doc.line(160, 60, 240, 60);
        doc.text('Page 5', 280, 210);

        // Page 6: Area Elevations (Portrait)
        doc.addPage();
        doc.setFontSize(20); doc.text('LAYOUT - AREA ELEVATIONS', 105, 30, { align: 'center' });
        doc.text('Area 1 - Flat Roof Front Elevation', 105, 50, { align: 'center' });
        doc.rect(30, 70, 150, 40); doc.line(30, 90, 180, 90);
        doc.rect(35, 100, 10, 20); doc.rect(85, 100, 10, 20); doc.rect(135, 100, 10, 20);
        doc.text('2622', 25, 110); doc.text('3000', 185, 110); doc.text('8000', 105, 125, { align: 'center' });
        doc.text('Timber Fascia (BK26 @ 900mm cts)', 30, 65); doc.text('Existing Gutter', 180, 65);
        doc.text('Quad Gutter Vic', 180, 125); doc.text('Cant 310 Deck (No Foot Traffic) (5063mm)', 105, 60, { align: 'center' });
        doc.text('108 beam to be replaced with 158 beam', 200, 80); doc.text('DP', 30, 125);
        doc.text('Page 6', 190, 280);

        // Page 7: Left Elevation (Portrait)
        doc.addPage();
        doc.setFontSize(20); doc.text('LAYOUT - AREA ELEVATIONS', 105, 30, { align: 'center' });
        doc.text('Area 1 - Flat Roof Left Elevation', 105, 50, { align: 'center' });
        doc.line(30, 200, 30, 80); doc.line(30, 200, 180, 200); doc.rect(25, 75, 160, 10); doc.line(30, 80, 180, 80);
        doc.rect(170, 180, 10, 20);
        doc.text('2°', 25, 70); doc.text('5000', 105, 210, { align: 'center' }); doc.text('3000', 25, 140); doc.text('2622', 185, 140);
        doc.text('Page 7', 190, 280);

        // Page 8: Design Changes History (Portrait)
        doc.addPage();
        doc.setFontSize(20); doc.text('DESIGN CHANGES HISTORY', 105, 30, { align: 'center' });
        doc.setFontSize(12); doc.text('Project ID: ' + (projectData?.id || 'N/A'), 20, 50);
        doc.text('Generated: ' + new Date().toLocaleDateString(), 20, 60);
        
        // Add design changes table
        await generateDesignChangesTable(doc, projectData?.id);

        doc.text('Page 8', 190, 280);

        doc.save(fileName);
    };

    const handleExportSingle = async () => {
        try {
            await exportAllAsSinglePdf(`${config.shape.roofType}_Full_Package.pdf`);
        } catch (error) {
            console.error('Error exporting single combined PDF:', error);
            alert('Error exporting single combined PDF. Please check the console for details.');
        }
    };

    const handleExportSingleFlat = async () => {
        try {
            await exportAllAsSinglePdf('Flat_Roof_Full_Package.pdf');
        } catch (error) {
            console.error('Error exporting Flat single PDF:', error);
            alert('Error exporting Flat single PDF.');
        }
    };

    const handleExportSingleGable = async () => {
        try {
            await exportAllAsSinglePdf('Gable_Roof_Full_Package.pdf');
        } catch (error) {
            console.error('Error exporting Gable single PDF:', error);
            alert('Error exporting Gable single PDF.');
        }
    };

    return (
        <div className="space-y-5 bg-muted p-4">
            <h3 className="text-xs font-medium text-muted-foreground uppercase">Export Configuration</h3>
            
            <div className="space-y-3">
            <button
                onClick={handleExport}
                className="h-10 w-full rounded bg-primary text-xs font-semibold text-primary-foreground uppercase transition-colors hover:bg-primary/90"
            >
                    Export Job (Single PDF)
                </button>
                
                <button
                    onClick={handleExportSingle}
                    className="h-10 w-full rounded bg-primary/80 text-xs font-semibold text-primary-foreground uppercase transition-colors hover:bg-primary"
                >
                    Export Single Combined PDF ({config.shape.roofType})
                </button>
                
                <button
                    onClick={handleExportFlatRoof}
                    className="h-10 w-full rounded bg-blue-600 text-xs font-semibold text-white uppercase transition-colors hover:bg-blue-700"
                >
                    Export Flat Roof PDFs
                </button>
                
                <button
                    onClick={handleExportSingleFlat}
                    className="h-10 w-full rounded bg-blue-500 text-xs font-semibold text-white uppercase transition-colors hover:bg-blue-600"
                >
                    Export Flat Roof (Single PDF)
                </button>
                
                <button
                    onClick={handleExportGableRoof}
                    className="h-10 w-full rounded bg-green-600 text-xs font-semibold text-white uppercase transition-colors hover:bg-green-700"
                >
                    Export Gable Roof PDFs
                </button>
                
                <button
                    onClick={handleExportSingleGable}
                    className="h-10 w-full rounded bg-green-500 text-xs font-semibold text-white uppercase transition-colors hover:bg-green-600"
                >
                    Export Gable Roof (Single PDF)
            </button>
            </div>
            
            <div className="text-xs text-muted-foreground">
                <p>• Generates complete PDF package with all layouts and specifications</p>
                <p>• Includes: Quotation, Job Summary, Layout Plans, Isometric Views, Elevations</p>
                <p>• Automatically names files based on roof type</p>
                <p>• PDFs match the format shown in your example images</p>
            </div>
        </div>
    );
}
