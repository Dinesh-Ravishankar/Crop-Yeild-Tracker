#include "DataPersistence.h"
#include <fstream>
#include <sstream>
#include <iostream>
#include <vector>
#include <cstddef>
#include <ctime>
#include <filesystem>

namespace {
    std::string escapeCsv(const std::string& value) {
        bool needsQuotes = false;
        std::string escaped;
        escaped.reserve(value.size());

        for (char c : value) {
            if (c == '"') {
                escaped += "\"\"";
                needsQuotes = true;
            } else {
                escaped += c;
                if (c == ',' || c == '\n' || c == '\r') {
                    needsQuotes = true;
                }
            }
        }

        if (needsQuotes) {
            return "\"" + escaped + "\"";
        }
        return escaped;
    }

    std::vector<std::string> parseCsvLine(const std::string& line) {
        std::vector<std::string> fields;
        std::string current;
        bool inQuotes = false;

        for (std::size_t i = 0; i < line.size(); ++i) {
            char c = line[i];
            if (c == '"') {
                if (inQuotes && i + 1 < line.size() && line[i + 1] == '"') {
                    current += '"';
                    ++i;
                } else {
                    inQuotes = !inQuotes;
                }
            } else if (c == ',' && !inQuotes) {
                fields.push_back(current);
                current.clear();
            } else {
                current += c;
            }
        }
        fields.push_back(current);
        return fields;
    }
}

namespace AgriTech {

    DataPersistence::DataPersistence(const std::string& fname) : filename(fname) {
        initializeHeader();
    }

    bool DataPersistence::fileExists() const {
        std::ifstream f(filename.c_str());
        return f.good();
    }

    void DataPersistence::initializeHeader() {
        if (!fileExists()) {
            std::ofstream f(filename);
            f << "Season,CropName,LandAreaAcres,IrrigationType,SoilType,SeedCost,FertilizerCost,PesticideCost,LaborCost,MiscCost,YieldKg,SellingPrice\n";
            f.close();
        }
    }

    bool DataPersistence::saveRecord(const CropRecord& record) {
        std::ofstream f(filename, std::ios::app);
        if (!f.is_open()) return false;

                f << escapeCsv(record.getSeason()) << ","
                    << escapeCsv(record.getCropName()) << ","
                    << record.getLandAreaAcres() << ","
                    << escapeCsv(record.getIrrigationType()) << ","
                    << escapeCsv(record.getSoilType()) << ","
          << record.getSeedCost() << ","
          << record.getFertilizerCost() << ","
                    << record.getPesticideCost() << ","
          << record.getLaborCost() << ","
          << record.getMiscCost() << ","
          << record.getYieldKg() << ","
          << record.getSellingPricePerKg() << "\n";
        
        f.close();
        return true;
    }

    std::vector<CropRecord> DataPersistence::loadAllRecords() {
        std::vector<CropRecord> records;
        std::ifstream f(filename);
        if (!f.is_open()) return records;

        lastLoadReport = {};

        std::string line;
        // Skip header
        std::getline(f, line);

        while (std::getline(f, line)) {
            if (line.empty()) continue;

            std::vector<std::string> tokens = parseCsvLine(line);

            try {
                // New format with crop details
                if (tokens.size() >= 12) {
                    records.emplace_back(
                        tokens[0],
                        tokens[1],
                        std::stod(tokens[2]),
                        tokens[3],
                        tokens[4],
                        std::stod(tokens[5]),
                        std::stod(tokens[6]),
                        std::stod(tokens[7]),
                        std::stod(tokens[8]),
                        std::stod(tokens[9]),
                        std::stod(tokens[10]),
                        std::stod(tokens[11])
                    );
                    ++lastLoadReport.validRows;
                // Legacy format support
                } else if (tokens.size() >= 8) {
                    records.emplace_back(
                        tokens[0],
                        tokens[1],
                        0.0,
                        "Unknown",
                        "Unknown",
                        std::stod(tokens[2]),
                        std::stod(tokens[3]),
                        0.0,
                        std::stod(tokens[4]),
                        std::stod(tokens[5]),
                        std::stod(tokens[6]),
                        std::stod(tokens[7])
                    );
                    ++lastLoadReport.validRows;
                    ++lastLoadReport.legacyRows;
                } else {
                    ++lastLoadReport.skippedRows;
                }
            } catch (...) {
                // Skip malformed CSV rows and continue loading valid data.
                ++lastLoadReport.skippedRows;
                continue;
            }
        }

        f.close();
        return records;
    }

    bool DataPersistence::overwriteAllRecords(const std::vector<CropRecord>& records) {
                if (!createBackupFile()) return false;

        std::ofstream f(filename, std::ios::trunc);
        if (!f.is_open()) return false;

        f << "Season,CropName,LandAreaAcres,IrrigationType,SoilType,SeedCost,FertilizerCost,PesticideCost,LaborCost,MiscCost,YieldKg,SellingPrice\n";
        for (const auto& record : records) {
                        f << escapeCsv(record.getSeason()) << ","
                            << escapeCsv(record.getCropName()) << ","
              << record.getLandAreaAcres() << ","
                            << escapeCsv(record.getIrrigationType()) << ","
                            << escapeCsv(record.getSoilType()) << ","
              << record.getSeedCost() << ","
              << record.getFertilizerCost() << ","
              << record.getPesticideCost() << ","
              << record.getLaborCost() << ","
              << record.getMiscCost() << ","
              << record.getYieldKg() << ","
              << record.getSellingPricePerKg() << "\n";
        }

        return true;
    }

    LoadReport DataPersistence::getLastLoadReport() const {
        return lastLoadReport;
    }

    bool DataPersistence::backupFileExists() const {
        std::ifstream backup(filename + ".bak", std::ios::binary);
        return backup.good();
    }

    bool DataPersistence::restoreFromBackup() {
        if (!backupFileExists()) return false;

        std::ifstream backup(filename + ".bak", std::ios::binary);
        if (!backup.is_open()) return false;

        std::ofstream current(filename, std::ios::binary | std::ios::trunc);
        if (!current.is_open()) return false;

        current << backup.rdbuf();
        return current.good();
    }

    bool DataPersistence::writeHealthReportToFile(const std::string& reportContent, std::string& outPath) const {
        std::time_t now = std::time(nullptr);
        std::tm tmNow{};
        #ifdef _WIN32
        localtime_s(&tmNow, &now);
        #else
        tmNow = *std::localtime(&now);
        #endif

        char stamp[32];
        std::strftime(stamp, sizeof(stamp), "%Y%m%d_%H%M%S", &tmNow);

        std::filesystem::path reportDir("reports");
        std::error_code ec;
        std::filesystem::create_directories(reportDir, ec);
        if (ec) return false;

        std::filesystem::path reportPath = reportDir / ("data_health_report_" + std::string(stamp) + ".txt");
        outPath = reportPath.generic_string();

        std::ofstream out(reportPath, std::ios::trunc);
        if (!out.is_open()) return false;

        char prettyDate[64];
        std::strftime(prettyDate, sizeof(prettyDate), "%d-%m-%Y %H:%M:%S", &tmNow);

        out << "SMART CROP YIELD & EXPENSE TRACKER\n";
        out << "Data Health Audit Report\n";
        out << "Generated On: " << prettyDate << "\n";
        out << "----------------------------------------------\n\n";
        out << reportContent;
        return out.good();
    }

    bool DataPersistence::createBackupFile() {
        std::ifstream source(filename, std::ios::binary);
        if (!source.good()) {
            return true;
        }

        std::ofstream backup(filename + ".bak", std::ios::binary | std::ios::trunc);
        if (!backup.is_open()) return false;

        backup << source.rdbuf();
        return backup.good();
    }

    bool DataPersistence::deleteRecordByIndex(std::size_t index) {
        auto records = loadAllRecords();
        if (index >= records.size()) return false;

        records.erase(records.begin() + static_cast<std::ptrdiff_t>(index));
        return overwriteAllRecords(records);
    }

    bool DataPersistence::updateRecordByIndex(std::size_t index, const CropRecord& updatedRecord) {
        auto records = loadAllRecords();
        if (index >= records.size()) return false;

        records[index] = updatedRecord;
        return overwriteAllRecords(records);
    }

}
