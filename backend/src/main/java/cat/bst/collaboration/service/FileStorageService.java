package cat.bst.collaboration.service;

import cat.bst.collaboration.config.StorageProperties;
import cat.bst.collaboration.exception.ApiException;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.*;
import java.util.Locale;
import java.util.UUID;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class FileStorageService {
    private final Path root;
    private final long maxFileSize;

    public FileStorageService(StorageProperties properties) {
        this.root = properties.getDirectory().toAbsolutePath().normalize();
        this.maxFileSize = properties.getMaxFileSize();
        if (maxFileSize < 1) throw new IllegalArgumentException("Storage max file size must be positive");
    }

    public String store(MultipartFile file, String category) {
        if (!category.equals("organizations") && !category.equals("campaigns")) {
            throw ApiException.badRequest("Unsupported storage category");
        }
        if (file == null || file.isEmpty()) throw ApiException.badRequest("An image file is required");
        if (file.getSize() > maxFileSize) throw ApiException.badRequest("Image exceeds the configured size limit");
        String extension;
        try (InputStream input = file.getInputStream()) {
            byte[] header = input.readNBytes(12);
            extension = detectImageType(header);
        } catch (IOException ex) {
            throw ApiException.badRequest("Could not read uploaded image");
        }
        String key = category + "/" + UUID.randomUUID() + "." + extension;
        Path target = resolveKey(key);
        try {
            Files.createDirectories(target.getParent());
            try (InputStream input = file.getInputStream()) {
                Files.copy(input, target, StandardCopyOption.REPLACE_EXISTING);
            }
        } catch (IOException ex) {
            throw new IllegalStateException("Could not store uploaded file", ex);
        }
        return key;
    }

    public Resource load(String key) {
        Path path = resolveKey(key);
        if (!Files.isRegularFile(path)) throw ApiException.notFound("File not found");
        return new FileSystemResource(path);
    }

    public String contentType(String key) {
        String lower = key.toLowerCase(Locale.ROOT);
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".jpg")) return "image/jpeg";
        if (lower.endsWith(".webp")) return "image/webp";
        throw ApiException.notFound("File not found");
    }

    public void delete(String key) {
        if (key == null || key.isBlank()) return;
        try {
            Files.deleteIfExists(resolveKey(key));
        } catch (IOException ex) {
            throw new IllegalStateException("Could not delete stored file", ex);
        }
    }

    private Path resolveKey(String key) {
        if (key == null || key.contains("\\") || key.startsWith("/") || key.contains("..")) {
            throw ApiException.badRequest("Invalid file key");
        }
        Path resolved = root.resolve(key).normalize();
        if (!resolved.startsWith(root)) throw ApiException.badRequest("Invalid file key");
        return resolved;
    }

    private String detectImageType(byte[] bytes) {
        if (bytes.length >= 8 && (bytes[0] & 0xff) == 0x89 && bytes[1] == 0x50
                && bytes[2] == 0x4e && bytes[3] == 0x47 && bytes[4] == 0x0d
                && bytes[5] == 0x0a && bytes[6] == 0x1a && bytes[7] == 0x0a) return "png";
        if (bytes.length >= 3 && (bytes[0] & 0xff) == 0xff && (bytes[1] & 0xff) == 0xd8
                && (bytes[2] & 0xff) == 0xff) return "jpg";
        if (bytes.length >= 12 && bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F'
                && bytes[3] == 'F' && bytes[8] == 'W' && bytes[9] == 'E'
                && bytes[10] == 'B' && bytes[11] == 'P') return "webp";
        throw ApiException.badRequest("Only JPEG, PNG, and WebP images are accepted");
    }
}
