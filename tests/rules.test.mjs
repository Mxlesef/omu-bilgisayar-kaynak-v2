/**
 * Firestore Güvenlik Kuralları — saldırı senaryosu testleri
 *
 * Çalıştırma:  npm run test:rules
 * (firebase emulators:exec ile Firestore emülatörü üzerinde çalışır)
 *
 * Her test, gerçek bir saldırganın Firebase SDK'yı doğrudan kullanarak
 * deneyebileceği bir işlemi modeler: istemcideki React kontrolleri
 * atladığı varsayılır; tek doğruluk kaynağı firestore.rules'tur.
 */
import { test, before, after, beforeEach, describe } from "node:test";
import fs from "node:fs";
import path from "node:path";
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} from "@firebase/rules-unit-testing";

const ROOT = path.resolve(import.meta.dirname, "..");

let testEnv;

const STUDENT_UID = "uid-student-1";
const OTHER_UID = "uid-student-2";
const ADMIN_UID = "uid-admin-1";
const OUTSIDER_UID = "uid-outsider";

const STUDENT_EMAIL = "23060101@stu.omu.edu.tr";
const OTHER_EMAIL = "22060214@stu.omu.edu.tr";
const ADMIN_EMAIL = "admin@omu.edu.tr";
const OUTSIDER_EMAIL = "kotu-niyetli@gmail.com";

let dbStudent, dbOther, dbAdmin, dbOutsider, dbAnon;

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: "demo-omu",
    firestore: {
      rules: fs.readFileSync(path.join(ROOT, "firestore.rules"), "utf8"),
      host: "127.0.0.1",
      port: 8080,
    },
  });
});

after(async () => {
  await testEnv?.cleanup();
});

beforeEach(async () => {
  await testEnv.clearFirestore();
  dbStudent = testEnv
    .authenticatedContext(STUDENT_UID, { email: STUDENT_EMAIL })
    .firestore();
  dbOther = testEnv
    .authenticatedContext(OTHER_UID, { email: OTHER_EMAIL })
    .firestore();
  dbAdmin = testEnv
    .authenticatedContext(ADMIN_UID, { email: ADMIN_EMAIL, admin: true })
    .firestore();
  dbOutsider = testEnv
    .authenticatedContext(OUTSIDER_UID, { email: OUTSIDER_EMAIL })
    .firestore();
  dbAnon = testEnv.unauthenticatedContext().firestore();

  // Uygulama akışında login anında oluşan kullanıcı kayıtları
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    const seed = (uid, email, displayName, role) =>
      db.doc(`users/${uid}`).set({
        uid,
        email,
        displayName,
        role,
        warningCount: 0,
        isBanned: false,
      });
    await Promise.all([
      seed(STUDENT_UID, STUDENT_EMAIL, "Test Öğrencisi", "student"),
      seed(OTHER_UID, OTHER_EMAIL, "Diğer Öğrenci", "student"),
      seed(ADMIN_UID, ADMIN_EMAIL, "Admin", "admin"),
    ]);
  });
});

function asContext(email, uid) {
  return testEnv.authenticatedContext(uid, { email }).firestore();
}

// ---------------------------------------------------------------------------

describe("users koleksiyonu — yetki yükseltme denemeleri", () => {
  test("öğrenci kendi kaydını 'student' olarak oluşturabilir", async () => {
    const db = asContext("25060777@stu.omu.edu.tr", "uid-yeni");
    await assertSucceeds(
      db.doc("users/uid-yeni").set({
        uid: "uid-yeni",
        email: "25060777@stu.omu.edu.tr",
        displayName: "Yeni Öğrenci",
        role: "student",
        warningCount: 0,
        isBanned: false,
      })
    );
  });

  test("SALDIRI: kendi kaydını 'admin' olarak oluşturma → RED", async () => {
    const db = asContext("25060777@stu.omu.edu.tr", "uid-yeni");
    await assertFails(
      db.doc("users/uid-yeni").set({
        uid: "uid-yeni",
        email: "25060777@stu.omu.edu.tr",
        displayName: "Saldırgan",
        role: "admin",
        warningCount: 0,
        isBanned: false,
      })
    );
  });

  test("SALDIRI: kendi dokümanında role='admin' güncellemesi → RED", async () => {
    await assertFails(dbStudent.doc(`users/${STUDENT_UID}`).update({ role: "admin" }));
  });

  test("SALDIRI: kendi uyarı sayacını değiştirme → RED", async () => {
    await assertFails(
      dbStudent.doc(`users/${STUDENT_UID}`).update({ warningCount: 999 })
    );
  });

  test("displayName güncellemesi (yasalı alanlar) → KABUL", async () => {
    await assertSucceeds(
      dbStudent.doc(`users/${STUDENT_UID}`).update({ displayName: "Yeni Ad" })
    );
  });

  test("admin, öğrencinin rolünü/banını güncelleyebilir → KABUL", async () => {
    await assertSucceeds(
      dbAdmin.doc(`users/${STUDENT_UID}`).update({ isBanned: true })
    );
  });

  test("öğrenci BAŞKA kullanıcının kaydını okuyamaz → RED (PII koruması)", async () => {
    await assertFails(dbStudent.doc(`users/${OTHER_UID}`).get());
  });

  test("admin kullanıcıları listeleyebilir → KABUL", async () => {
    await assertSucceeds(dbAdmin.collection("users").get());
  });

  test("anonim kullanıcı okuyamaz → RED", async () => {
    await assertFails(dbAnon.doc(`users/${STUDENT_UID}`).get());
  });
});

describe("progress — kullanıcı izolasyonu", () => {
  test("kendi ilerlemesini yazar/okur → KABUL", async () => {
    const ref = dbStudent.doc(`users/${STUDENT_UID}/progress/main`);
    await assertSucceeds(ref.set({ completedTopicIds: ["t1"] }));
    await assertSucceeds(ref.get());
  });

  test("SALDIRI: başkasının ilerleme dokümanına yazma → RED", async () => {
    await assertFails(
      dbOther.doc(`users/${STUDENT_UID}/progress/main`).set({
        completedTopicIds: ["hack"],
      })
    );
  });
});

describe("topics/questions/resources — onay kuyruğu baypas denemeleri", () => {
  const topicBase = {
    courseId: "bil203",
    authorId: STUDENT_UID,
    authorName: "Test Öğrencisi",
    title: "Deneme Konu",
    summary: "özet",
    contentMarkdown: "içerik",
  };

  test("öğrenci 'pending' konu gönderebilir → KABUL", async () => {
    await assertSucceeds(
      dbStudent.doc("topics/t1").set({ ...topicBase, status: "pending" })
    );
  });

  test("SALDIRI: kendini 'approved' oluşturma → RED", async () => {
    await assertFails(
      dbStudent.doc("topics/t1").set({ ...topicBase, status: "approved" })
    );
  });

  test("SALDIRI: kendi pending konusunu approved yapma → RED", async () => {
    await dbStudent.doc("topics/t1").set({ ...topicBase, status: "pending" });
    await assertFails(dbStudent.doc("topics/t1").update({ status: "approved" }));
  });

  test("admin onaylayabilir → KABUL", async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await ctx
        .firestore()
        .doc("topics/t1")
        .set({ ...topicBase, status: "pending" });
    });
    await assertSucceeds(dbAdmin.doc("topics/t1").update({ status: "approved" }));
  });

  test("OMÜ dışı e-posta konu oluşturamaz → RED", async () => {
    await assertFails(
      dbOutsider.doc("topics/t1").set({
        ...topicBase,
        authorId: OUTSIDER_UID,
        status: "pending",
      })
    );
  });

  test("anonim konu oluşturamaz → RED", async () => {
    await assertFails(
      dbAnon.doc("topics/t1").set({ ...topicBase, status: "pending" })
    );
  });

  test("onaylanmamış konu anonim okumaya kapalı → RED", async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await ctx
        .firestore()
        .doc("topics/t1")
        .set({ ...topicBase, status: "pending" });
    });
    await assertFails(dbAnon.doc("topics/t1").get());
  });

  test("SALDIRI: resources'a http:// veya userinfo'lu URL → RED", async () => {
    const base = {
      courseId: "bil203",
      authorId: STUDENT_UID,
      authorName: "Test",
      title: "Kaynak",
      description: "aciklama",
      status: "pending",
    };
    await assertFails(
      dbStudent.doc("resources/r1").set({ ...base, url: "http://ornek.com/x.pdf" })
    );
    await assertFails(
      dbStudent
        .doc("resources/r2")
        .set({ ...base, url: "https://evil.com@drive.google.com/x" })
    );
  });

  test("temiz https kaynak → KABUL", async () => {
    await assertSucceeds(
      dbStudent.doc("resources/r3").set({
        courseId: "bil203",
        authorId: STUDENT_UID,
        authorName: "Test",
        title: "Kaynak",
        description: "aciklama",
        status: "pending",
        url: "https://drive.google.com/file/d/abc/view",
      })
    );
  });

  test("SALDIRI: anonim courses yazma → RED; admin yazar → KABUL", async () => {
    await assertFails(dbAnon.doc("courses/bil999").set({ name: "hack" }));
    await assertSucceeds(dbAdmin.doc("courses/bil999").set({ name: "seed" }));
  });
});

describe("notes/discussions — moderasyon baypas ve oy manipülasyonu", () => {
  async function seedNote() {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await ctx.firestore().doc("notes/n1").set({
        courseId: "bil103",
        courseCode: "BİL103",
        title: "Not",
        content: "içerik",
        authorId: OTHER_UID,
        authorName: "Diğer Öğrenci",
        helpfulBy: [],
        reportCount: 0,
        isHidden: false,
      });
    });
  }

  test("öğrenci not oluşturabilir → KABUL", async () => {
    await assertSucceeds(
      dbStudent.doc("notes/n-new").set({
        courseId: "bil103",
        courseCode: "BİL103",
        title: "Benim notum",
        content: "içerik",
        authorId: STUDENT_UID,
        authorName: "Test Öğrencisi",
        helpfulBy: [],
        reportCount: 0,
        isHidden: false,
      })
    );
  });

  test("SALDIRI: başkası adına (authorId taklidi) not → RED", async () => {
    await assertFails(
      dbStudent.doc("notes/n-sahte").set({
        courseId: "bil103",
        title: "Sahte",
        content: "içerik",
        authorId: OTHER_UID,
        authorName: "Diğer Öğrenci",
        isHidden: false,
        reportCount: 0,
      })
    );
  });

  test("SALDIRI: oluştururken isHidden=true yazma → RED", async () => {
    await assertFails(
      dbStudent.doc("notes/n-h").set({
        courseId: "bil103",
        title: "x",
        content: "içerik",
        authorId: STUDENT_UID,
        isHidden: true,
        reportCount: 0,
      })
    );
  });

  test("kendi faydalı oyunı ekleme/çıkarma → KABUL", async () => {
    await seedNote();
    await assertSucceeds(
      dbStudent.doc("notes/n1").update({ helpfulBy: [STUDENT_UID] })
    );
    await assertSucceeds(dbStudent.doc("notes/n1").update({ helpfulBy: [] }));
  });

  test("SALDIRI: başkalarının uid'lerini oy listesine ekleme → RED", async () => {
    await seedNote();
    await assertFails(
      dbStudent
        .doc("notes/n1")
        .update({ helpfulBy: [STUDENT_UID, OTHER_UID, "uid-999"] })
    );
  });

  test("SALDIRI: isHidden/reportCount değiştirme (yazar bile olsa) → RED", async () => {
    await seedNote();
    await assertFails(
      dbOther.doc("notes/n1").update({ isHidden: true, reportCount: 99 })
    );
  });

  test("gizli not anonim okunamaz → RED; admin okur → KABUL", async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await ctx.firestore().doc("notes/n-hidden").set({
        courseId: "bil103",
        title: "gizli",
        content: "x",
        authorId: OTHER_UID,
        isHidden: true,
        reportCount: 5,
      });
    });
    await assertFails(dbAnon.doc("notes/n-hidden").get());
    await assertSucceeds(dbAdmin.doc("notes/n-hidden").get());
  });

  test("uygulamanın listeleme sorgusu (isHidden==false) anonim çalışır", async () => {
    await seedNote();
    await assertSucceeds(
      dbAnon.collection("notes").where("isHidden", "==", false).get()
    );
  });

  test("SALDIRI: reply oluştururken authorId taklidi → RED", async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await ctx.firestore().doc("discussions/d1").set({
        courseId: "bil103",
        title: "Tartışma",
        body: "govde",
        authorId: OTHER_UID,
        isHidden: false,
        reportCount: 0,
      });
    });
    await assertFails(
      dbStudent.doc("discussions/d1/replies/r1").set({
        courseId: "bil103",
        body: "sahte yanıt",
        authorId: OTHER_UID,
        isHidden: false,
        reportCount: 0,
      })
    );
    await assertSucceeds(
      dbStudent.doc("discussions/d1/replies/r2").set({
        courseId: "bil103",
        body: "gerçek yanıt",
        authorId: STUDENT_UID,
        isHidden: false,
        reportCount: 0,
      })
    );
  });
});

describe("reports — bildirim bütünlüğü", () => {
  test("geçerli deterministik rapor → KABUL", async () => {
    await assertSucceeds(
      dbStudent.doc(`reports/note_n1_${STUDENT_UID}`).set({
        targetId: "n1",
        targetType: "note",
        courseId: "bil103",
        courseCode: "BİL103",
        targetTitle: "Not",
        targetPreview: "onizleme",
        targetAuthorId: OTHER_UID,
        targetAuthorName: "Diğer",
        reportedBy: STUDENT_UID,
        reportedByEmail: STUDENT_EMAIL,
        reason: "spam",
        description: "reklam icerigi",
        status: "pending",
      })
    );
  });

  test("SALDIRI: sahte reportedBy / farklı id → RED", async () => {
    await assertFails(
      dbStudent.doc("reports/note_n1_anyone").set({
        targetId: "n1",
        targetType: "note",
        reportedBy: OTHER_UID,
        reportedByEmail: OTHER_EMAIL,
        status: "pending",
        description: "x",
      })
    );
  });

  test("SALDIRI: başkasının raporlarını listeleme → RED; admin → KABUL", async () => {
    await assertFails(dbStudent.collection("reports").get());
    await assertSucceeds(dbAdmin.collection("reports").get());
  });

  test("raporu yalnızca admin günceller → RED/KABUL", async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await ctx.firestore().doc(`reports/note_n1_${STUDENT_UID}`).set({
        targetId: "n1",
        targetType: "note",
        reportedBy: STUDENT_UID,
        reportedByEmail: STUDENT_EMAIL,
        status: "pending",
        description: "x",
      });
    });
    await assertFails(
      dbStudent.doc(`reports/note_n1_${STUDENT_UID}`).update({ status: "approved" })
    );
    await assertSucceeds(
      dbAdmin.doc(`reports/note_n1_${STUDENT_UID}`).update({ status: "approved" })
    );
  });
});

describe("ban etkisi", () => {
  test("banlı kullanıcı yeni içerik oluşturamaz → RED", async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await ctx.firestore().doc(`users/${STUDENT_UID}`).update({ isBanned: true });
    });
    await assertFails(
      dbStudent.doc("notes/n-ban").set({
        courseId: "bil103",
        title: "x",
        content: "y",
        authorId: STUDENT_UID,
        isHidden: false,
        reportCount: 0,
      })
    );
  });
});
