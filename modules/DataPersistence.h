#ifndef DATA_PERSISTENCE_H
#define DATA_PERSISTENCE_H

#include "CropRecord.h"
#include <vector>
#include <string>
#include <cstddef>

namespace AgriTech {

    struct LoadReport {
        std::size_t validRows = 0;
        std::size_t skippedRows = 0;
        std::size_t legacyRows = 0;
    };

    class DataPersistence {
    private:
        std::string filename;
        LoadReport lastLoadReport;

        bool createBackupFile();

    public:
        DataPersistence(const std::string& fname = "records.csv");

        // Save a single record (Append)
        bool saveRecord(const CropRecord& record);

        // Load all records from file
        std::vector<CropRecord> loadAllRecords();

        // Returns report from the most recent load operation.
        LoadReport getLastLoadReport() const;

        // Returns true if a backup file exists for recovery.
        bool backupFileExists() const;

        // Restore the data file from backup.
        bool restoreFromBackup();

        // Write a textual health report to disk and return the path.
        bool writeHealthReportToFile(const std::string& reportContent, std::string& outPath) const;

        // Replace all records in file (used for delete/update workflows)
        bool overwriteAllRecords(const std::vector<CropRecord>& records);

        // Delete a record by zero-based index from current dataset
        bool deleteRecordByIndex(std::size_t index);

        // Update a record by zero-based index
        bool updateRecordByIndex(std::size_t index, const CropRecord& updatedRecord);

        // Helper to check if file exists
        bool fileExists() const;

        // Initialize file with header if it doesn't exist
        void initializeHeader();
    };

}

#endif // DATA_PERSISTENCE_H
