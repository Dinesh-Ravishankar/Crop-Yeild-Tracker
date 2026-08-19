#include "CropRecord.h"
#include <iostream>
#include <iomanip>

namespace AgriTech {

    CropRecord::CropRecord(std::string s, std::string name, double area, std::string irrigation, std::string soil, double sc, double fc, double pc, double lc, double mc, double yk, double sp)
        : season(s), cropName(name), landAreaAcres(area), irrigationType(irrigation), soilType(soil), seedCost(sc), fertilizerCost(fc), pesticideCost(pc), laborCost(lc), miscCost(mc), yieldKg(yk), sellingPricePerKg(sp) {}

    void CropRecord::displaySummary() const {
        std::cout << "\n----------------------------------------" << std::endl;
        std::cout << " Season: " << season << " | Crop: " << cropName << std::endl;
        std::cout << "----------------------------------------" << std::endl;
        std::cout << std::fixed << std::setprecision(2);
        std::cout << " Crop Details: " << std::endl;
        std::cout << "   - Area:       " << landAreaAcres << " acres" << std::endl;
        std::cout << "   - Irrigation: " << irrigationType << std::endl;
        std::cout << "   - Soil Type:  " << soilType << std::endl;
        std::cout << " Costs: " << std::endl;
        std::cout << "   - Seeds:      " << seedCost << std::endl;
        std::cout << "   - Fertilizer: " << fertilizerCost << std::endl;
        std::cout << "   - Pesticide:  " << pesticideCost << std::endl;
        std::cout << "   - Labor:      " << laborCost << std::endl;
        std::cout << "   - Misc:       " << miscCost << std::endl;
        std::cout << " Product: " << std::endl;
        std::cout << "   - Total Yield: " << yieldKg << " kg" << std::endl;
        std::cout << "   - Sale Price:  " << sellingPricePerKg << " per kg" << std::endl;
        std::cout << "----------------------------------------" << std::endl;
    }

}
