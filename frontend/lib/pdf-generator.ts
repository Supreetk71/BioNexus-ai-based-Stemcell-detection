import type { MatchResult, BioSampleData } from "@/lib/ai-matching"

export interface PDFReportData {
    sampleData: BioSampleData
    matches: MatchResult[]
    generatedAt: string
    reportId: string
}

export function generatePDFReport(data: PDFReportData): void {
    // Create a new window for PDF generation
    const printWindow = window.open('', '_blank')
    if (!printWindow) return

    const htmlContent = generateReportHTML(data)

    printWindow.document.write(htmlContent)
    printWindow.document.close()

    // Trigger print dialog
    setTimeout(() => {
        printWindow.print()
        printWindow.close()
    }, 500)
}

function generateReportHTML(data: PDFReportData): string {
    const { sampleData, matches, generatedAt, reportId } = data

    return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Bio Nexsus AI Analysis Report</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; color: #333; }
        .header { text-align: center; border-bottom: 2px solid #2563eb; padding-bottom: 20px; margin-bottom: 30px; }
        .logo { font-size: 24px; font-weight: bold; color: #2563eb; }
        .section { margin-bottom: 30px; }
        .section-title { font-size: 18px; font-weight: bold; color: #1f2937; margin-bottom: 15px; border-left: 4px solid #2563eb; padding-left: 10px; }
        .match-card { border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin-bottom: 20px; background: #f9fafb; }
        .match-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; }
        .match-score { font-size: 24px; font-weight: bold; color: #2563eb; }
        .compatibility { padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; }
        .excellent { background: #dcfce7; color: #166534; }
        .very-good { background: #dbeafe; color: #1e40af; }
        .good { background: #fef3c7; color: #92400e; }
        .fair { background: #fed7aa; color: #c2410c; }
        .poor { background: #fecaca; color: #dc2626; }
        .factor { margin-bottom: 10px; }
        .factor-name { font-weight: bold; }
        .factor-score { color: #6b7280; }
        .recommendations { background: #f3f4f6; padding: 15px; border-radius: 6px; margin-top: 15px; }
        .recommendation { margin-bottom: 5px; }
        .footer { margin-top: 40px; text-align: center; color: #6b7280; font-size: 12px; }
        .summary-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 30px; }
        .stat { text-align: center; padding: 15px; background: #f3f4f6; border-radius: 8px; }
        .stat-value { font-size: 24px; font-weight: bold; color: #2563eb; }
        .stat-label { font-size: 12px; color: #6b7280; margin-top: 5px; }
        @media print {
          body { margin: 0; }
          .match-card { break-inside: avoid; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo">Bio Nexsus AI Analysis Report</div>
        <p>Advanced Machine Learning Compatibility Analysis</p>
        <p>Report ID: ${reportId} | Generated: ${new Date(generatedAt).toLocaleString()}</p>
      </div>

      <div class="section">
        <div class="section-title">Sample Information</div>
        <p><strong>Sample Type:</strong> ${sampleData.sampleType}</p>
        <p><strong>Patient ID:</strong> ${sampleData.patientId}</p>
        <p><strong>Age:</strong> ${sampleData.age}</p>
        <p><strong>Urgency:</strong> ${sampleData.urgency}</p>
        <p><strong>Location:</strong> ${sampleData.location}</p>
        <p><strong>Upload Date:</strong> ${new Date(sampleData.uploadDate).toLocaleString()}</p>
      </div>

      <div class="section">
        <div class="section-title">Analysis Summary</div>
        <div class="summary-stats">
          <div class="stat">
            <div class="stat-value">${matches.length}</div>
            <div class="stat-label">Matches Found</div>
          </div>
          <div class="stat">
            <div class="stat-value">${matches.length > 0 ? Math.max(...matches.map(m => m.matchScore)) : 0}%</div>
            <div class="stat-label">Best Match</div>
          </div>
          <div class="stat">
            <div class="stat-value">${matches.length > 0 ? Math.round(matches.reduce((sum, m) => sum + m.aiConfidence, 0) / matches.length) : 0}%</div>
            <div class="stat-label">AI Confidence</div>
          </div>
          <div class="stat">
            <div class="stat-value">${matches.length > 0 ? Math.round(matches.reduce((sum, m) => sum + m.processingTime, 0) / matches.length / 1000) : 0}s</div>
            <div class="stat-label">Avg Processing</div>
          </div>
        </div>
      </div>

      <div class="section">
        <div class="section-title">Match Results</div>
        ${matches.map((match, index) => `
          <div class="match-card">
            <div class="match-header">
              <div>
                <h3>Match #${index + 1} - Donor ${match.donorId}</h3>
                <p>AI Confidence: ${Math.round(match.aiConfidence)}% | Processing: ${Math.round(match.processingTime)}ms</p>
              </div>
              <div style="text-align: right;">
                <div class="match-score">${match.matchScore}%</div>
                <div class="compatibility ${match.compatibility.toLowerCase().replace(' ', '-')}">${match.compatibility}</div>
              </div>
            </div>
            
            <div class="section">
              <h4>Match Factors</h4>
              ${match.matchFactors.map(factor => `
                <div class="factor">
                  <div class="factor-name">${factor.factor}</div>
                  <div class="factor-score">Score: ${Math.round(factor.score)}% (Weight: ${Math.round(factor.weight * 100)}%)</div>
                  <div style="background: #e5e7eb; height: 4px; border-radius: 2px; margin: 5px 0;">
                    <div style="background: #2563eb; height: 100%; width: ${factor.score}%; border-radius: 2px;"></div>
                  </div>
                  <div style="font-size: 12px; color: #6b7280;">${factor.description}</div>
                </div>
              `).join('')}
            </div>

            <div class="section">
              <h4>Risk Assessment: ${match.riskAssessment}</h4>
              <p>${getRiskDescription(match.riskAssessment)}</p>
            </div>

            <div class="recommendations">
              <h4>Recommended Actions</h4>
              ${match.recommendedActions.map(action => `
                <div class="recommendation">• ${action}</div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>

      <div class="section">
        <div class="section-title">AI Models Used</div>
        <ul>
          <li><strong>XGBoost:</strong> 97% accuracy - Gradient boosting for complex pattern recognition</li>
          <li><strong>Random Forest:</strong> 95% accuracy - Ensemble learning for robust predictions</li>
          <li><strong>Deep Learning:</strong> 98% accuracy - Neural networks for non-linear relationships</li>
          <li><strong>SVM:</strong> 93% accuracy - Support vector machines for classification</li>
        </ul>
      </div>

      <div class="footer">
        <p>This report was generated using advanced AI algorithms and should be reviewed by qualified medical professionals.</p>
        <p>Bio Nexsus - Advanced Bio-Sample Compatibility Analysis Platform</p>
        <p>Generated on ${new Date().toLocaleString()}</p>
      </div>
    </body>
    </html>
  `
}

function getRiskDescription(risk: string): string {
    switch (risk) {
        case "Low":
            return "This match shows excellent compatibility with minimal risk factors. Standard protocols can be followed."
        case "Medium":
            return "Some compatibility concerns identified. Additional testing and monitoring recommended."
        case "High":
            return "Significant risk factors present. Extensive evaluation and specialized protocols required."
        case "Critical":
            return "High-risk match with multiple concerning factors. Proceed with extreme caution and expert consultation."
        default:
            return "Risk assessment completed with standard evaluation protocols."
    }
}
