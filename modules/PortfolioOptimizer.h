#ifndef PORTFOLIO_OPTIMIZER_H
#define PORTFOLIO_OPTIMIZER_H

#include "CropRecord.h"
#include <string>
#include <vector>

namespace AgriTech {

    struct PortfolioRequest {
        double totalAcres = 0.0;
        double budget = 0.0;
        std::string season = "Any";
        std::string riskTolerance = "Medium";
    };

    struct CropAllocation {
        std::string cropName;
        double allocatedAcres = 0.0;
        double expectedYieldKg = 0.0;
        double expectedRevenue = 0.0;
        double expectedCost = 0.0;
        double expectedProfit = 0.0;
        std::string rationale;
    };

    struct PortfolioPlan {
        bool feasible = false;
        bool budgetConstrained = false;
        std::string message;
        std::string riskBand;
        std::vector<CropAllocation> allocations;
        double totalAllocatedAcres = 0.0;
        double totalExpectedYieldKg = 0.0;
        double totalExpectedRevenue = 0.0;
        double totalExpectedCost = 0.0;
        double totalExpectedProfit = 0.0;
    };

    class PortfolioOptimizer {
    public:
        static PortfolioPlan generatePlan(const PortfolioRequest& request, const std::vector<CropRecord>& records);
    };

}

#endif // PORTFOLIO_OPTIMIZER_H