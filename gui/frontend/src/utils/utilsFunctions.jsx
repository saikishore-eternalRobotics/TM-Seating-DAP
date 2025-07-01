import {pdf_file_headers,csv_file_headers} from '../utils/initialData.jsx';
import jsPDF from "jspdf";
import autoTable from 'jspdf-autotable';
import { ImageCamApi } from '../services/inspectionService.jsx';

export function getFormattedDateTime() {
  const now = new Date();

  const pad = (n) => n.toString().padStart(2, '0');

  const day = pad(now.getDate());
  const month = pad(now.getMonth() + 1); // Months are 0-based
  const year = now.getFullYear();

  const hours = pad(now.getHours());
  const minutes = pad(now.getMinutes());
  const seconds = pad(now.getSeconds());

  return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
}

export function updateCardsData(cardsData,totalInspectionRes) {
  console.log(cardsData,totalInspectionRes);
  
  const updatedCards = cardsData.map(card => ({
    ...card,
    value: totalInspectionRes[card.key] !== null && totalInspectionRes[card.key] !== undefined
      ? totalInspectionRes[card.key]
      : 0
  }));

  return updatedCards;
}

export function minMaxDate() {
    const today = new Date();
    today.setMinutes(today.getMinutes() - today.getTimezoneOffset()); 
    const minDate = new Date(today);
    minDate.setDate(today.getDate() - 44);
    const maxDate = today.toISOString().slice(0, 10);

  return { minDate, maxDate };
}

export const handlePdfDownload = ({user,pdfSummaryData,data, fromDate,toDate,date,source,title}) => {
  console.log("res",user,pdfSummaryData,data);
  
    const doc = new jsPDF();

    doc.setFontSize(15);
    doc.setTextColor("#000000");
    doc.setFillColor("#040b2e");
    doc.text("VGUARD BATTERY INSPECTION SYSTEM", 105, 20, { align: 'center' });

    if(source === "Inspections" || source === "Inspection Results"){
      doc.setDrawColor(0);
      doc.setLineWidth(0.2);
      doc.line(10, 30, 200, 30);
      doc.text(`${source === "Inspections" ? "Inspection Results" : "Inspection Data"}`, `${source === "Inspection Details" ? 33 : 36}`, 38, { align: 'center' });
    }
    
    // Add date, time
    doc.setFontSize(14);
    doc.setTextColor("#000000");
    doc.setFillColor("#182047");
    autoTable(doc, {
      body: [
        [
          'Created On: ' + new Date().toDateString(),
          `Created By: ${user}`,
          source === "Inspections" ? `From: ${fromDate}` : '',
          source === "Inspections" ? `To: ${toDate}` : ''
        ]
      ],
      startY: source === "Software Inspections Page" ? 38 : 43,
    });

    if(source === "Software Inspections Page"){
      doc.setDrawColor(0);
      doc.setLineWidth(0.2);
      doc.line(10, 30, 200, 30);
      doc.text(title, 52, doc.previousAutoTable.finalY + 10, { align: 'center' });
    }

    if (source === "Inspections") {
      autoTable(doc, {
        head: [['Title Case', 'Total Count']],
        theme: 'grid',
        startY: 55,
        headStyles: { fillColor: [51, 122, 183] },
        columnStyles: {
          0: { cellWidth: 'wrap' },
          1: { cellWidth: 'wrap' },
        },
        bodyStyles: { align: 'center' },
        body: [
          ['Total Bumper Inspections', pdfSummaryData?.total_inspections],
          ['OK Inspections', pdfSummaryData?.ok_inspections || 0],
          ['NG Inspections', pdfSummaryData?.ng_inspections || 0],
          ['Defects', pdfSummaryData?.defects || 0]
        ],
      });

      autoTable(doc, {
        startY: 100,
        head: [pdf_file_headers],
        body: data.map((item) => [
          item.inspection_id,
          item?.customer_name,
          item?.model_type,
          item?.model_number,
          item?.date,
          item?.shift,
          item?.inspection_result
        ]),
        rowPageBreak: 'avoid',
        styles: {
          fontSize: 10,
          cellPadding: 2,
          overflow: 'linebreak'
        },
        columnStyles: {
          0: { cellWidth: 45 },
          1: { cellWidth: 25 },
          2: { cellWidth: 20 },
          3: { cellWidth: 20 },
          4: { cellWidth: 38 },
          5: { cellWidth: 15 },
          6: { cellWidth: 18 },
        },
      });
    }else if(source==="Inspection Details"){
      autoTable(doc, {
        head: [['Inspection Item', 'Value']],
        theme: 'grid',
        startY: 55,
        headStyles: { fillColor: [51, 122, 183] },
        columnStyles: {
          0: { cellWidth: 'wrap' },
          1: { cellWidth: 'wrap' },
        },
        bodyStyles: { align: 'center' },
        body: [
          ['INSPECTION ID', data?.inspection_id || '--'],
          ['CUSTOMER NAME', data?.customer_name|| '--'],
          ['MODEL TYPE',data?.model_type || '--'],
          ['MODEL NUMBER', data?.model_number || '--'],
          ['STATUS',data?.inspection_result || '--'],
          ['INSPECTION DATE & TIME', data?.date || '--'],
          ['SHIFT', data?.shift|| '--'],
          ['DEFECTS', data?.defects || 0]
        ],
        didParseCell: function (tableData) {
        if (tableData.section === 'body') {
          const colIndex = tableData.column.index;
          const value = tableData.cell.raw;

          if (colIndex === 1 && tableData.row.index === 4) {
            if (value === 'OK') {
              tableData.cell.styles.textColor = '#36b37e'; 
            } else if (value === 'NG') {
              tableData.cell.styles.textColor = '#ff5630';
            }
          }

          if (colIndex === 1 && tableData.row.index === 7) {
            if (Number(value) === 0) {
              tableData.cell.styles.textColor = '#36b37e';
            } else {
              tableData.cell.styles.textColor = '#ff5630';
            }
          }
        }
      }
      });

      let y = doc.lastAutoTable.finalY + 10;
      doc.setFontSize(14);
      doc.setF
      doc.setTextColor("#000000");
      doc.setFillColor("#040b2e");
      doc.text('Inspection Images', 14, y);
      y += 10;

      const pageHeight = doc.internal.pageSize.height;
      const marginTop = 20;
      const paddingBetweenImages = 10;
      const labelHeight = 5;

      const imageConfigs = [
        { src: ImageCamApi('cam1',data?.inspection_id,data?.model_number), label: 'Cam-1' },
        { src: ImageCamApi('cam2',data?.inspection_id,data?.model_number), label: 'Cam-2' },
        { src: ImageCamApi('cam3',data?.inspection_id,data?.model_number), label: 'Cam-3' }
      ];

      const imgWidth = 150;
      const imgHeight = 100;

      imageConfigs.forEach(({ src, label }) => {
        if (src) {
          const requiredSpace = imgHeight + labelHeight + paddingBetweenImages;

          if (y + requiredSpace > pageHeight) {
            doc.addPage();
            y = marginTop;
          }
          doc.setFontSize(12);
          doc.setTextColor("#000000");
          doc.setFillColor("#182047");
          doc.text(label, 14, y);
          y += 3;
          doc.addImage(src, 'JPEG', 14, y, imgWidth, imgHeight);
          y += imgHeight + paddingBetweenImages;
        }
      });

      autoTable(doc, {
        head: [['Defect Type', 'Status']],
        theme: 'grid',
        startY: y,
        headStyles: { fillColor: [51, 122, 183] },
        columnStyles: {
          0: { cellWidth: 'wrap' },
          1: { cellWidth: 'wrap' },
        },
        bodyStyles: { align: 'center' },
        body: [
          ['POLARITY MARKING', data?.defects_details?.marking || '--'],
          ['POLARITY CHECKING', data?.defects_details?.pattern|| '--'],
          ['SEPARATOR MISSING',data?.defects_details?.separator || '--'],
        ],
        didParseCell: function (data) {
          if (data.section === 'body' && data.column.index === 1) {
            const status = data.cell.raw;
            if (status === 'OK') {
              data.cell.styles.textColor = "#36b37e";     
            } else if (status === 'NG') {
              data.cell.styles.textColor = "#ff5630";     
            } else {
              data.cell.styles.textColor = "#101623"; 
            }
          }
        }
      });
    }else{
      let y= doc.lastAutoTable.finalY + 16;
      autoTable(doc, {
        startY: y,
        head: [pdf_file_headers],
        body: data.map((item) => [
          item.inspection_id,
          item?.customer_name,
          item?.model_type,
          item?.model_number,
          item?.date,
          item?.shift,
          item?.inspection_result
        ]),
        rowPageBreak: 'avoid',
        styles: {
          fontSize: 10,
          cellPadding: 2,
          overflow: 'linebreak'
        },
        columnStyles: {
          0: { cellWidth: 45 },
          1: { cellWidth: 25 },
          2: { cellWidth: 20 },
          3: { cellWidth: 20 },
          4: { cellWidth: 38 },
          5: { cellWidth: 15 },
          6: { cellWidth: 18 },
        },
      });
    }


    doc.save(`${source === "Software Inspections Page" ? date : source === "Inspection Details" ? data?.inspection_id : `${fromDate} - ${toDate}`}.pdf`);
};

export const handleCsvDownload = (data, fileName) => {
    const dataArray = data.map((item, index) => [`="${item.inspection_id}"`, item?.customer_name, item?.model_type, item?.model_number, `="${item?.date}"`, item?.shift, item?.inspection_result, item?.defects, item?.defects_details?.marking,item?.defects_details?.pattern, item?.defects_details?.separator]);
    const columnHeadings = csv_file_headers;
    const csvContent = "data:text/csv;charset=utf-8," + [columnHeadings, ...dataArray].map(row => row.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);

    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${fileName}.csv`);
    link.style.display = "none";

    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
};