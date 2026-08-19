#include "FinanceEngine.h"

namespace AgriTech {

    double FinanceEngine::calculateTotalInvestment(const CropRecord& record) {
        return record.getSeedCost() + 
               record.getFertilizerCost() + 
               record.getPesticideCost() +
               record.getLaborCost() + 
               record.getMiscCost();
    }

    double FinanceEngine::calculateGrossRevenue(const CropRecord& record) {
        return record.getYieldKg() * record.getSellingPricePerKg();
    }

    double FinanceEngine::calculateNetProfit(const CropRecord& record) {
        return calculateGrossRevenue(record) - calculateTotalInvestment(record);
    }

    double FinanceEngine::calculateProfitMargin(const CropRecord& record) {
        double investment = calculateTotalInvestment(record);
        if (investment == 0) return 0.0;
        return (calculateNetProfit(record) / investment) * 100.0;
    }

}
