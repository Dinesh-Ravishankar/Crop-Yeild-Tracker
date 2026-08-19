#include "PortfolioOptimizer.h"
#include "KnowledgeBase.h"
#include <algorithm>
#include <cctype>
#include <cmath>
#include <map>

namespace {
    std::string toLower(const std::string& value) {
        std::string out = value;
        std::transform(out.begin(), out.end(), out.begin(), [](unsigned char c) { return static_cast<char>(std::tolower(c)); });
        return out;
    }

    struct CropStats {
        double totalArea = 0.0;
        double totalYield = 0.0;
        double totalRevenue = 0.0;
        double totalCost = 0.0;
        std::vector<double> profitPerAcre;
    };

    struct Candidate {
        std::string cropName;
        double expectedYieldPerAcre = 0.0;
        double expectedRevenuePerAcre = 0.0;
        double expectedCostPerAcre = 0.0;
        double expectedProfitPerAcre = 0.0;
        double score = 0.0;
        std::string rationale;
    };

    double computeStdDev(const std::vector<double>& values) {
        if (values.size() <= 1) return 0.0;
        double sum = 0.0;
        for (double v : values) sum += v;
        double mean = sum / static_cast<double>(values.size());

        double sq = 0.0;
        for (double v : values) {
            double d = v - mean;
            sq += d * d;
        }
        return std::sqrt(sq / static_cast<double>(values.size()));
    }

    double safeDiv(double a, double b) {
        return b > 0.0 ? (a / b) : 0.0;
    }

    int targetDiversificationCount(const std::string& riskTolerance) {
        std::string risk = toLower(riskTolerance);
        if (risk == "low") return 3;
        if (risk == "high") return 1;
        return 2;
    }

    double riskPenaltyWeight(const std::string& riskTolerance) {
        std::string risk = toLower(riskTolerance);
        if (risk == "low") return 1.5;
        if (risk == "high") return 0.6;
        return 1.0;
    }
}

namespace AgriTech {

    PortfolioPlan PortfolioOptimizer::generatePlan(const PortfolioRequest& request, const std::vector<CropRecord>& records) {
        PortfolioPlan plan;
        plan.riskBand = request.riskTolerance;

        if (request.totalAcres <= 0.0) {
            plan.message = "Total acres must be greater than 0.";
            return plan;
        }

        if (request.budget <= 0.0) {
            plan.message = "Budget must be greater than 0.";
            return plan;
        }

        std::map<std::string, CropStats> statsByCrop;
        for (const auto& r : records) {
            if (r.getLandAreaAcres() <= 0.0) continue;

            auto& s = statsByCrop[r.getCropName()];
            s.totalArea += r.getLandAreaAcres();
            s.totalYield += r.getYieldKg();
            s.totalRevenue += r.getYieldKg() * r.getSellingPricePerKg();
            s.totalCost += r.getSeedCost() + r.getFertilizerCost() + r.getPesticideCost() + r.getLaborCost() + r.getMiscCost();

            double profit = (r.getYieldKg() * r.getSellingPricePerKg())
                - (r.getSeedCost() + r.getFertilizerCost() + r.getPesticideCost() + r.getLaborCost() + r.getMiscCost());
            s.profitPerAcre.push_back(profit / r.getLandAreaAcres());
        }

        std::vector<Candidate> candidates;
        std::string requestedSeason = toLower(request.season);
        double penaltyWeight = riskPenaltyWeight(request.riskTolerance);

        for (const auto& intelPair : CROP_INTEL) {
            const std::string& crop = intelPair.first;
            const CropMetadata& intel = intelPair.second;

            const CropStats* stats = nullptr;
            auto statsIt = statsByCrop.find(crop);
            if (statsIt != statsByCrop.end()) {
                stats = &statsIt->second;
            }

            double histYieldPerAcre = stats ? safeDiv(stats->totalYield, stats->totalArea) : intel.avgYieldPerAcre;
            double histRevenuePerAcre = stats ? safeDiv(stats->totalRevenue, stats->totalArea) : 0.0;
            double histCostPerAcre = stats ? safeDiv(stats->totalCost, stats->totalArea) : intel.avgCostPerAcre;

            double benchmarkYield = intel.avgYieldPerAcre;
            double yieldRatio = benchmarkYield > 0.0 ? (histYieldPerAcre / benchmarkYield) : 1.0;
            if (yieldRatio < 0.80) yieldRatio = 0.80;
            if (yieldRatio > 1.20) yieldRatio = 1.20;

            double expectedYieldPerAcre = benchmarkYield * yieldRatio;
            double expectedCostPerAcre = (histCostPerAcre > 0.0) ? ((histCostPerAcre + intel.avgCostPerAcre) / 2.0) : intel.avgCostPerAcre;

            double marketPricePerKg = 24.0;
            if (histYieldPerAcre > 0.0 && histRevenuePerAcre > 0.0) {
                marketPricePerKg = histRevenuePerAcre / histYieldPerAcre;
            }

            double expectedRevenuePerAcre = expectedYieldPerAcre * marketPricePerKg;
            double expectedProfitPerAcre = expectedRevenuePerAcre - expectedCostPerAcre;

            double volatility = stats ? computeStdDev(stats->profitPerAcre) : expectedCostPerAcre * 0.20;
            double normalizedVolatility = expectedCostPerAcre > 0.0 ? (volatility / expectedCostPerAcre) : 0.0;
            double riskPenalty = normalizedVolatility * expectedCostPerAcre * penaltyWeight;

            bool seasonAligned = requestedSeason == "any" || requestedSeason.empty() || toLower(intel.primarySeason) == requestedSeason;
            double seasonBonus = seasonAligned ? expectedCostPerAcre * 0.04 : -expectedCostPerAcre * 0.02;

            double score = expectedProfitPerAcre - riskPenalty + seasonBonus;

            if (score <= 0.0) continue;

            Candidate c;
            c.cropName = crop;
            c.expectedYieldPerAcre = expectedYieldPerAcre;
            c.expectedRevenuePerAcre = expectedRevenuePerAcre;
            c.expectedCostPerAcre = expectedCostPerAcre;
            c.expectedProfitPerAcre = expectedProfitPerAcre;
            c.score = score;
            c.rationale = seasonAligned ? "season-aligned" : "off-season";
            candidates.push_back(c);
        }

        if (candidates.empty()) {
            plan.message = "No feasible profitable crops were found under the current assumptions.";
            return plan;
        }

        std::sort(candidates.begin(), candidates.end(), [](const Candidate& a, const Candidate& b) {
            return a.score > b.score;
        });

        int diversify = targetDiversificationCount(request.riskTolerance);
        if (diversify < 1) diversify = 1;
        if (diversify > static_cast<int>(candidates.size())) diversify = static_cast<int>(candidates.size());

        std::vector<Candidate> selected(candidates.begin(), candidates.begin() + diversify);

        double totalScore = 0.0;
        for (const auto& c : selected) totalScore += c.score;
        if (totalScore <= 0.0) {
            plan.message = "Plan generation failed due to low candidate quality.";
            return plan;
        }

        for (const auto& c : selected) {
            double weight = c.score / totalScore;
            double acres = request.totalAcres * weight;

            CropAllocation allocation;
            allocation.cropName = c.cropName;
            allocation.allocatedAcres = acres;
            allocation.expectedYieldKg = acres * c.expectedYieldPerAcre;
            allocation.expectedRevenue = acres * c.expectedRevenuePerAcre;
            allocation.expectedCost = acres * c.expectedCostPerAcre;
            allocation.expectedProfit = acres * c.expectedProfitPerAcre;
            allocation.rationale = c.rationale;
            plan.allocations.push_back(allocation);
        }

        for (const auto& a : plan.allocations) {
            plan.totalAllocatedAcres += a.allocatedAcres;
            plan.totalExpectedYieldKg += a.expectedYieldKg;
            plan.totalExpectedRevenue += a.expectedRevenue;
            plan.totalExpectedCost += a.expectedCost;
            plan.totalExpectedProfit += a.expectedProfit;
        }

        if (plan.totalExpectedCost > request.budget && plan.totalExpectedCost > 0.0) {
            double scale = request.budget / plan.totalExpectedCost;
            plan.budgetConstrained = true;

            plan.totalAllocatedAcres = 0.0;
            plan.totalExpectedYieldKg = 0.0;
            plan.totalExpectedRevenue = 0.0;
            plan.totalExpectedCost = 0.0;
            plan.totalExpectedProfit = 0.0;

            for (auto& a : plan.allocations) {
                a.allocatedAcres *= scale;
                a.expectedYieldKg *= scale;
                a.expectedRevenue *= scale;
                a.expectedCost *= scale;
                a.expectedProfit *= scale;

                plan.totalAllocatedAcres += a.allocatedAcres;
                plan.totalExpectedYieldKg += a.expectedYieldKg;
                plan.totalExpectedRevenue += a.expectedRevenue;
                plan.totalExpectedCost += a.expectedCost;
                plan.totalExpectedProfit += a.expectedProfit;
            }
        }

        plan.feasible = true;
        if (plan.budgetConstrained) {
            plan.message = "Plan adjusted to stay within budget. Unallocated acres can be kept fallow or used for low-input crops.";
        } else {
            plan.message = "Plan generated successfully within budget and acreage limits.";
        }

        return plan;
    }

}