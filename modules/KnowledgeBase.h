#ifndef KNOWLEDGE_BASE_H
#define KNOWLEDGE_BASE_H

#include <string>
#include <map>
#include <vector>

namespace AgriTech {

    // Standard crops supported by the system
    const std::vector<std::string> SUPPORTED_CROPS = {
        "Wheat", "Rice", "Corn", "Soybean", "Potato", "Cotton", "Sugarcane"
    };

    struct CropMetadata {
        double avgYieldPerAcre;   // in kg
        double avgCostPerAcre;    // in currency units
        std::string primarySeason;
    };

    // Built-in intelligence for yield/cost benchmarking
    const std::map<std::string, CropMetadata> CROP_INTEL = {
        {"Wheat",     {1200.0, 15000.0, "Winter"}},
        {"Rice",      {1800.0, 25000.0, "Monsoon"}},
        {"Corn",      {2500.0, 18000.0, "Summer"}},
        {"Soybean",   {1000.0, 12000.0, "Summer"}},
        {"Potato",    {8000.0, 45000.0, "Winter"}},
        {"Cotton",    {800.0,  20000.0, "Spring"}},
        {"Sugarcane", {35000.0, 60000.0, "Yearly"}}
    };

}

#endif // KNOWLEDGE_BASE_H
