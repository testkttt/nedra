// Недра для iPhone и iPad: полноэкранное окно WebKit с игрой из файла nedra.html.
import AVFoundation
import UIKit
import WebKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        // Не прерываем музыку игрока и уважаем беззвучный режим.
        try? AVAudioSession.sharedInstance().setCategory(.ambient, mode: .default)
        return true
    }
}

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        guard let scene = scene as? UIWindowScene else { return }
        let window = UIWindow(windowScene: scene)
        window.rootViewController = GameController()
        window.makeKeyAndVisible()
        self.window = window
    }

    func sceneDidBecomeActive(_ scene: UIScene) { UIApplication.shared.isIdleTimerDisabled = true }
    func sceneWillResignActive(_ scene: UIScene) { UIApplication.shared.isIdleTimerDisabled = false }
}

/// Мир хранится файлом в папке приложения; рядом лежит прошлая копия.
enum Storage {
    private static var folder: URL {
        let base = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        try? FileManager.default.createDirectory(at: base, withIntermediateDirectories: true)
        return base
    }
    private static var file: URL { folder.appendingPathComponent("world.json") }
    private static var backup: URL { folder.appendingPathComponent("world.bak.json") }

    static func save(_ text: String) {
        let data = Data(text.utf8)
        guard (try? JSONSerialization.jsonObject(with: data)) != nil else { return }
        if let old = try? Data(contentsOf: file) { try? old.write(to: backup, options: .atomic) }
        try? data.write(to: file, options: .atomic)
    }

    static func load() -> String {
        for url in [file, backup] {
            if let data = try? Data(contentsOf: url),
               (try? JSONSerialization.jsonObject(with: data)) != nil,
               let text = String(data: data, encoding: .utf8) { return text }
        }
        return ""
    }
}

/// Прокси, чтобы WebKit не удерживал контроллер.
final class SaveHandler: NSObject, WKScriptMessageHandler {
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        if let text = message.body as? String { Storage.save(text) }
    }
}

final class GameController: UIViewController, WKNavigationDelegate {
    private var web: WKWebView!

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { false }
    // Первый свайп от края не сворачивает игру случайно.
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }

    override func viewDidLoad() {
        super.viewDidLoad()
        let blue = UIColor(red: 0.22, green: 0.47, blue: 0.91, alpha: 1)
        view.backgroundColor = blue
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.userContentController.add(SaveHandler(), name: "nedraSave")
        web = WKWebView(frame: view.bounds, configuration: config)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.navigationDelegate = self
        web.isOpaque = false
        web.backgroundColor = blue
        web.scrollView.backgroundColor = blue
        web.scrollView.isScrollEnabled = false
        web.scrollView.bounces = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.allowsLinkPreview = false
        view.addSubview(web)
        start()
    }

    /// Передаёт странице сохранение и мостик для записи, затем открывает игру.
    private func start() {
        let content = web.configuration.userContentController
        content.removeAllUserScripts()
        let encoded = (try? JSONEncoder().encode([Storage.load()])).flatMap { String(data: $0, encoding: .utf8) } ?? "[\"\"]"
        let bridge = """
        window.NEDRA_SAVE = \(encoded)[0];
        window.nedraSave = function (s) {
            window.webkit.messageHandlers.nedraSave.postMessage(s);
            return Promise.resolve();
        };
        """
        content.addUserScript(WKUserScript(source: bridge, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        guard let page = Bundle.main.url(forResource: "nedra", withExtension: "html") else { return }
        web.loadFileURL(page, allowingReadAccessTo: page)
    }

    // iOS может выгрузить страницу при нехватке памяти: открываем заново с последним сохранением.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { start() }
}
