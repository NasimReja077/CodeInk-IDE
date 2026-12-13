class SyncFileModel {
    constructor(collection) {
        this.collection = collection;
    }

    findByProject(projectId) {
        return this.collection.find({ projectId }).toArray();
    }

    upsert(projectId, relativePath, content) {
        return this.collection.updateOne(
            { projectId, path: relativePath },
            {
                $set: {
                    content,
                    updatedAt: new Date(),
                },
            },
            { upsert: true }
        );
    }

    delete(projectId, relativePath) {
        return this.collection.deleteOne({ projectId, path: relativePath });
    }
}

module.exports = SyncFileModel;
