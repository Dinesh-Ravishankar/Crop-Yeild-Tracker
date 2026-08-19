#ifndef FINANCE_ENGINE_H
#define FINANCE_ENGINE_H

#include "CropRecord.h"

namespace AgriTech {

    class FinanceEngine {
    public:
        // Calculate total investment (all costs summed)
        static double calculateTotalInvestment(const CropRecord& record);

        // Calculate gross revenue (yield * selling price)
        static double calculateGrossRevenue(const CropRecord& record);

        // Calculate net profit or loss
        static double calculateNetProfit(const CropRecord& record);

        // Calculate profit margin percentage
        static double calculateProfitMargin(const CropRecord& record);
    };

}

#endif // FINANCE_ENGINE_H
