#ifndef CROP_RECORD_H
#define CROP_RECORD_H

#include <string>

namespace AgriTech {

    class CropRecord {
    private:
        std::string season;
        std::string cropName;
        double landAreaAcres;
        std::string irrigationType;
        std::string soilType;
        double seedCost;
        double fertilizerCost;
        double pesticideCost;
        double laborCost;
        double miscCost;
        double yieldKg;
        double sellingPricePerKg;

    public:
        // Constructor
        CropRecord(std::string s, std::string name, double area, std::string irrigation, std::string soil, double sc, double fc, double pc, double lc, double mc, double yk, double sp);
        
        // Use default constructor for storage loading
        CropRecord() : landAreaAcres(0), seedCost(0), fertilizerCost(0), pesticideCost(0), laborCost(0), miscCost(0), yieldKg(0), sellingPricePerKg(0) {}

        // Getters
        std::string getSeason() const { return season; }
        std::string getCropName() const { return cropName; }
        double getLandAreaAcres() const { return landAreaAcres; }
        std::string getIrrigationType() const { return irrigationType; }
        std::string getSoilType() const { return soilType; }
        double getSeedCost() const { return seedCost; }
        double getFertilizerCost() const { return fertilizerCost; }
        double getPesticideCost() const { return pesticideCost; }
        double getLaborCost() const { return laborCost; }
        double getMiscCost() const { return miscCost; }
        double getYieldKg() const { return yieldKg; }
        double getSellingPricePerKg() const { return sellingPricePerKg; }

        // Setters
        void setSeason(const std::string& s) { season = s; }
        void setCropName(const std::string& name) { cropName = name; }
        void setLandAreaAcres(double area) { landAreaAcres = area; }
        void setIrrigationType(const std::string& irrigation) { irrigationType = irrigation; }
        void setSoilType(const std::string& soil) { soilType = soil; }
        // ... more setters as needed ...

        // Display utility
        void displaySummary() const;
    };

}

#endif // CROP_RECORD_H
