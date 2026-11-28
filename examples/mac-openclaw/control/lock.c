#define _POSIX_C_SOURCE 200809L
#define _DARWIN_C_SOURCE 1
#define _DEFAULT_SOURCE 1
#include <sys/file.h>
#include <sys/stat.h>
#include <fcntl.h>
#include <unistd.h>
#include <time.h>
#include <errno.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#ifdef __APPLE__
#include <CommonCrypto/CommonDigest.h>
#else
#include <openssl/sha.h>
#endif

static int authorized_snapshot(char **argv) {
    if (strcmp(argv[4], "-") == 0) return 1;
    if (strlen(argv[7]) != 64) return 0;
    int fd = open(argv[4], O_RDONLY | O_NOFOLLOW);
    struct stat info;
    if (fd < 0) return 0;
    int valid = fstat(fd, &info) == 0 && S_ISREG(info.st_mode) &&
        info.st_uid == geteuid() && !(info.st_mode & 0077) &&
        (unsigned long long)info.st_dev == strtoull(argv[5], NULL, 10) &&
        (unsigned long long)info.st_ino == strtoull(argv[6], NULL, 10);
    unsigned char data[4097];
    ssize_t count = valid ? read(fd, data, sizeof(data)) : -1;
    close(fd);
    if (count < 0 || count > 4096) return 0;
    unsigned char digest[32];
#ifdef __APPLE__
    CC_SHA256(data, (CC_LONG)count, digest);
#else
    SHA256(data, (size_t)count, digest);
#endif
    const char *digits = "0123456789abcdef";
    for (size_t i = 0; i < sizeof(digest); ++i) {
        if (argv[7][i * 2] != digits[digest[i] >> 4] ||
            argv[7][i * 2 + 1] != digits[digest[i] & 15]) return 0;
    }
    return 1;
}

static long long milliseconds(void) {
    struct timespec value;
    if (clock_gettime(CLOCK_MONOTONIC, &value) != 0) return -1;
    return (long long)value.tv_sec * 1000 + value.tv_nsec / 1000000;
}

/* Keep the kernel lock across exec. The actual signed CLI owns it until exit,
   including when its Node caller disappears. Never unlink the lock inode. */
int main(int argc, char **argv) {
    if (argc < 9) return 64;
    char *end = NULL;
    long timeout = strtol(argv[1], &end, 10);
    if (!end || *end || timeout < 0 || timeout > 120000) return 64;
    int notify = atoi(argv[3]);
    if (notify != -1 && notify != 3) return 64;
    int fd = open(argv[2], O_RDWR | O_CREAT | O_NOFOLLOW, 0600);
    struct stat info;
    if (fd < 0 || fstat(fd, &info) != 0 || !S_ISREG(info.st_mode) ||
        info.st_uid != geteuid() || (info.st_mode & 0077)) {
        fputs("CONTROL_COORDINATION_INVALID\n", stderr);
        if (notify >= 0) (void)write(notify, "REJECTED\n", 9);
        return 73;
    }
    long long start = milliseconds();
    if (start < 0) return 74;
    for (;;) {
        if (flock(fd, LOCK_EX | LOCK_NB) == 0) break;
        if (errno != EWOULDBLOCK && errno != EAGAIN && errno != EINTR) return 74;
        if (milliseconds() - start >= timeout) {
            fputs("CONTROL_BUSY\n", stderr);
            if (notify >= 0) (void)write(notify, "BUSY\n", 5);
            return 75;
        }
        struct timespec pause = {0, 20000000};
        nanosleep(&pause, NULL);
    }
    int flags = fcntl(fd, F_GETFD);
    if (flags < 0 || fcntl(fd, F_SETFD, flags & ~FD_CLOEXEC) < 0) return 74;
    if (notify >= 0) {
        if (fcntl(notify, F_SETFD, FD_CLOEXEC) < 0) return 74;
        (void)write(notify, "LOCKED\n", 7);
    }
    if (!authorized_snapshot(argv)) {
        if (notify >= 0) (void)write(notify, "STOPPED\n", 8);
        return 77;
    }
    execv(argv[8], &argv[8]);
    if (notify >= 0) (void)write(notify, "EXEC_FAILED\n", 12);
    perror("CONTROL_EXEC_FAILED");
    return 76;
}
