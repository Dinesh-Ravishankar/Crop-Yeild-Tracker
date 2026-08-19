#include "ReportGenerator.h"
#include "FinanceEngine.h"
#include "KnowledgeBase.h"
#include <iostream>
#include <iomanip>
#include <map>
#include <vector>

namespace AgriTech {

    std::string ReportGenerator::findMostProfitableCrop(const std::vector<CropRecord>& records) {
        if (records.empty()) return "None";

        std::map<std::string, double> profitMap;
        for (const auto& r : records) {
            profitMap[r.getCropName()] += FinanceEngine::calculateNetProfit(r);
        }

        std::string bestCrop;
        double maxProfit = -1e18; // Very low initial
        for (const auto& pair : profitMap) {
            if (pair.second > maxProfit) {
                maxProfit = pair.second;
                bestCrop = pair.first;
            }
        }
        return bestCrop;
    }

    std::string ReportGenerator::findMostEfficientCrop(const std::vector<CropRecord>& records) {
        if (records.empty()) return "None";

        std::map<std::string, std::pair<double, double>> cropYieldArea; // crop -> {totalYield, totalArea}
        for (const auto& r : records) {
            cropYieldArea[r.getCropName()].first += r.getYieldKg();
            cropYieldArea[r.getCropName()].second += r.getLandAreaAcres();
        }

        std::string bestCrop = "None";
        double bestYieldPerAcre = -1.0;
        for (const auto& entry : cropYieldArea) {
            const std::string& crop = entry.first;
            double totalYield = entry.second.first;
            double totalArea = entry.second.second;
            if (totalArea <= 0.0) continue;

            double yieldPerAcre = totalYield / totalArea;
            if (yieldPerAcre > bestYieldPerAcre) {
                bestYieldPerAcre = yieldPerAcre;
                bestCrop = crop;
            }
        }

        return bestCrop;
    }

    double ReportGenerator::calculateTotalSeasonalProfit(const std::vector<CropRecord>& records) {
        double total = 0;
        for (const auto& r : records) {
            total += FinanceEngine::calculateNetProfit(r);
        }
        return total;
    }

    void ReportGenerator::printBenchmarkInsights(const std::vector<CropRecord>& records) {
        if (records.empty()) {
            std::cout << "\nNo records available for benchmark insights." << std::endl;
            return;
        }

        struct Aggregate {
            double totalYield = 0.0;
            double totalArea = 0.0;
            double totalCost = 0.0;
        };

        std::map<std::string, Aggregate> grouped;
        for (const auto& r : records) {
            grouped[r.getCropName()].totalYield += r.getYieldKg();
            grouped[r.getCropName()].totalArea += r.getLandAreaAcres();
            grouped[r.getCropName()].totalCost += FinanceEngine::calculateTotalInvestment(r);
        }

        std::cout << "\nBenchmark Delta (per acre)" << std::endl;
        std::cout << std::setfill('-') << std::setw(86) << "-" << std::setfill(' ') << std::endl;
        std::cout << std::left << std::setw(14) << "Crop"
                  << std::setw(18) << "Yield/acre"
                  << std::setw(18) << "Expected"
                  << std::setw(16) << "Yield Delta%"
                  << std::setw(20) << "Cost Delta%" << std::endl;
        std::cout << std::setfill('-') << std::setw(86) << "-" << std::setfill(' ') << std::endl;

        for (const auto& pair : grouped) {
            const auto& crop = pair.first;
            const auto& agg = pair.second;
            if (agg.totalArea <= 0.0) continue;

            auto intel = CROP_INTEL.find(crop);
            if (intel == CROP_INTEL.end()) {
                std::cout << std::left << std::setw(14) << crop
                          << std::setw(18) << "N/A"
                          << std::setw(18) << "N/A"
                          << std::setw(16) << "N/A"
                          << std::setw(20) << "N/A" << std::endl;
                continue;
            }

            double yieldPerAcre = agg.totalYield / agg.totalArea;
            double costPerAcre = agg.totalCost / agg.totalArea;
            double expectedYield = intel->second.avgYieldPerAcre;
            double expectedCost = intel->second.avgCostPerAcre;

            double yieldDeltaPct = expectedYield > 0.0 ? ((yieldPerAcre - expectedYield) / expectedYield) * 100.0 : 0.0;
            double costDeltaPct = expectedCost > 0.0 ? ((costPerAcre - expectedCost) / expectedCost) * 100.0 : 0.0;

            std::cout << std::left << std::setw(14) << crop
                      << std::setw(18) << std::fixed << std::setprecision(2) << yieldPerAcre
                      << std::setw(18) << expectedYield
                      << std::setw(16) << yieldDeltaPct
                      << std::setw(20) << costDeltaPct
                      << std::endl;
        }
        std::cout << std::setfill('-') << std::setw(86) << "-" << std::setfill(' ') << std::endl;
    }

    void ReportGenerator::printSmartAlerts(const std::vector<CropRecord>& records) {
        if (records.empty()) {
            std::cout << "\nNo records available for alerts." << std::endl;
            return;
        }

        std::vector<std::string> alerts;
        for (const auto& r : records) {
            auto intel = CROP_INTEL.find(r.getCropName());
            if (intel == CROP_INTEL.end() || r.getLandAreaAcres() <= 0.0) continue;

            double investment = FinanceEngine::calculateTotalInvestment(r);
            double costPerAcre = investment / r.getLandAreaAcres();
            double yieldPerAcre = r.getYieldKg() / r.getLandAreaAcres();
            double margin = FinanceEngine::calculateProfitMargin(r);
            double pesticideShare = investment > 0.0 ? (r.getPesticideCost() / investment) * 100.0 : 0.0;

            if (yieldPerAcre < intel->second.avgYieldPerAcre * 0.80) {
                alerts.push_back("[Yield Risk] " + r.getSeason() + " | " + r.getCropName() + " is below 80% of expected yield per acre.");
            }
            if (costPerAcre > intel->second.avgCostPerAcre * 1.20) {
                alerts.push_back("[Cost Risk] " + r.getSeason() + " | " + r.getCropName() + " cost per acre is over 120% of benchmark.");
            }
            if (margin < 10.0) {
                alerts.push_back("[Margin Alert] " + r.getSeason() + " | " + r.getCropName() + " margin is below 10%.");
            }
            if (pesticideShare > 20.0) {
                alerts.push_back("[Input Alert] " + r.getSeason() + " | " + r.getCropName() + " pesticide cost is above 20% of total investment.");
            }
        }

        std::cout << "\nSmart Alerts" << std::endl;
        std::cout << std::setfill('-') << std::setw(86) << "-" << std::setfill(' ') << std::endl;
        if (alerts.empty()) {
            std::cout << "No active alerts. Current records are within configured thresholds." << std::endl;
        } else {
            for (const auto& alert : alerts) {
                std::cout << " - " << alert << std::endl;
            }
        }
        std::cout << std::setfill('-') << std::setw(86) << "-" << std::setfill(' ') << std::endl;
    }

    void ReportGenerator::printFullReport(const std::vector<CropRecord>& records) {
        if (records.empty()) {
            std::cout << "\nNo records found to display." << std::endl;
            return;
        }

        std::cout << "\n" << std::setfill('=') << std::setw(132) << "=" << std::endl;
        std::cout << "                      SEASONAL PERFORMANCE REPORT" << std::endl;
        std::cout << std::setfill('=') << std::setw(132) << "=" << std::setfill(' ') << std::endl;
        
        std::cout << std::left << std::setw(12) << "Season"
              << std::setw(14) << "Crop"
              << std::setw(8) << "Area"
              << std::setw(14) << "Irrigation"
              << std::setw(12) << "Soil"
                  << std::setw(15) << "Investment" 
                  << std::setw(15) << "Revenue" 
                  << std::setw(12) << "Profit" 
                  << std::setw(10) << "Margin%" << std::endl;
        std::cout << std::setfill('-') << std::setw(132) << "-" << std::setfill(' ') << std::endl;

        for (const auto& r : records) {
            double inv = FinanceEngine::calculateTotalInvestment(r);
            double rev = FinanceEngine::calculateGrossRevenue(r);
            double prof = FinanceEngine::calculateNetProfit(r);
            double marg = FinanceEngine::calculateProfitMargin(r);

            std::cout << std::left << std::setw(12) << r.getSeason()
                      << std::setw(14) << r.getCropName()
                      << std::setw(8) << r.getLandAreaAcres()
                      << std::setw(14) << r.getIrrigationType()
                      << std::setw(12) << r.getSoilType()
                      << std::fixed << std::setprecision(2)
                      << std::setw(15) << inv
                      << std::setw(15) << rev
                      << std::setw(12) << prof
                      << std::setw(10) << marg << "%" << std::endl;
        }
        std::cout << std::setfill('=') << std::setw(132) << "=" << std::endl;
    }

}
