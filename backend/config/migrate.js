const mongoose = require('mongoose');
const Subject = require('../models/Subject');
const Attendance = require('../models/Attendance');

async function runMigration() {
  try {
    // Rename totalConducted → totalClasses in existing Subject docs
    const subDocs = await Subject.find({ totalConducted: { $exists: true } }).lean();
    for (const doc of subDocs) {
      await Subject.updateOne(
        { _id: doc._id },
        { $set: { totalClasses: doc.totalConducted ?? 0 }, $unset: { totalConducted: '' } }
      );
    }
    if (subDocs.length > 0) {
      console.log(`Migrated ${subDocs.length} subjects: totalConducted → totalClasses`);
    }

    // Delete sessions array from existing subjects (no longer used)
    const sessionResult = await Subject.updateMany(
      { sessions: { $exists: true } },
      { $unset: { sessions: '' } }
    );
    if (sessionResult.modifiedCount > 0) {
      console.log(`Cleaned sessions from ${sessionResult.modifiedCount} subjects`);
    }

    // Rename attended → attendedClasses in existing Attendance docs
    const attDocs = await Attendance.find({ attended: { $exists: true }, attendedClasses: { $exists: false } }).lean();
    for (const doc of attDocs) {
      await Attendance.updateOne(
        { _id: doc._id },
        { $set: { attendedClasses: doc.attended ?? 0 }, $unset: { attended: '' } }
      );
    }
    if (attDocs.length > 0) {
      console.log(`Migrated ${attDocs.length} attendance records: attended → attendedClasses`);
    }

    // Remove total field from Attendance docs
    const totalResult = await Attendance.updateMany(
      { total: { $exists: true } },
      { $unset: { total: '' } }
    );
    if (totalResult.modifiedCount > 0) {
      console.log(`Cleaned total field from ${totalResult.modifiedCount} attendance records`);
    }

    // Drop legacy indexes on Attendance collection
    const attCol = mongoose.connection.db.collection('attendances');
    const existingIndexes = await attCol.indexes();
    for (const idx of existingIndexes) {
      // Remove any legacy user_1_subject_1 index (old schema, blocks multi-session marking)
      if (idx.name === 'user_1_subject_1') {
        await attCol.dropIndex('user_1_subject_1');
        console.log('Dropped legacy index: user_1_subject_1');
      }
    }
    // Delete orphaned attendance records with null session (prevents correct index creation)
    const orphaned = await attCol.countDocuments({ session: null });
    if (orphaned > 0) {
      await attCol.deleteMany({ session: null });
      console.log(`Deleted ${orphaned} orphaned attendance records (session=null)`);
    }
    // Sync mongoose indexes to ensure user_1_session_1 unique index exists
    await Attendance.syncIndexes();

    console.log('Migration complete');
  } catch (err) {
    console.error('Migration error:', err.message);
  }
}

module.exports = runMigration;
