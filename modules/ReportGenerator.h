#ifndef REPORT_GENERATOR_H
#define REPORT_GENERATOR_H

#include "CropRecord.h"
#include <vector>
#include <string>

namespace AgriTech {

    class ReportGenerator {
    public:
        // Find the crop with the highest total profit
        static std::string findMostProfitableCrop(const std::vector<CropRecord>& records);

        // Find the crop with the highest average yield per kg (efficiency)
        static std::string findMostEfficientCrop(const std::vector<CropRecord>& records);

        // Calculate total seasonal profit
        static double calculateTotalSeasonalProfit(const std::vector<CropRecord>& records);

        // Print benchmark deltas (actual vs expected per acre) for each crop
        static void printBenchmarkInsights(const std::vector<CropRecord>& records);

        // Print rule-based alerts for at-risk entries
        static void printSmartAlerts(const std::vector<CropRecord>& records);

        // Print a full summary table to the console
        static void printFullReport(const std::vector<CropRecord>& records);
    };

}

#endif // REPORT_GENERATOR_H
