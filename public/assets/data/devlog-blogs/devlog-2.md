For this devlog, I’ve started my project by making a window. I’ve warmed up with using the Win32 API and making it use a modern OpenGL version before, so creating it wasn’t a problem.

```
class Window {
private:
    Renderer renderer;

    static void* GetWGLProcAddress(const char* name);
    static LRESULT CALLBACK WindowProc(HWND hwnd, UINT msg, WPARAM wParam, LPARAM lParam);

    int LoadGLDummyWindowThenKill(HINSTANCE hInstance) const;
    int LoadActualWindow(HINSTANCE hInstance, int nCmdShow) const;
public:
    Renderer getRenderer() const;

    int GenerateWindow(HINSTANCE hInstance, int nCmdShow) const;
    int TerminateWindow(HINSTANCE hInstance) const;
};
```

After some time of coding, I wanted to make the code structure and add abstractions, since this is an OOP language after all.

I decided to make a class called `AppProperties`  
```
struct AppProperties {
    const int WINDOW_WIDTH = 1000;
    const int WINDOW_HEIGHT = 500;
    
    const float WINDOW_BACKGROUND[4] = { 0.5f, 0.5f, 0.5f, 1.0f };

    const char* CLASS_NAME = "SmallEngineClass";
    HWND hwnd = nullptr;
    HDC hdc = nullptr;
    HGLRC hrc = nullptr;
};
```

Well, still not knowing whether what is supposed to be revealed out and what's not, I guess for now I'll put all the variables I think should be global into here.

Next, I also made a `Renderer` class, which has these functions:
```
class Renderer {
public:
    void update(float delta);
    void init();
    void render();
};
```

where I'm mostly just trying to copy how game engines have in their scripts, with `render()` being the function that is drawing the things out with the VBO and VAOs.

And lastly, right now, `update()` can't do anything at all because it is run every frame. This leads to the creation of the `Time` class
```
class Time {
private:
    LARGE_INTEGER frequency;
    LARGE_INTEGER lastTime;
    float deltaTime = 0.0f;
public:
    Time();

    void timeUpdate();
    float getDeltaTime() const;
};
```

Now, we have a way to track every frame, and the delta time. And lastly, I put all of these files into one big folder called core, this is probably gonna be really important and a core part to the project (pun intended).

That's it for this devlog, the next one would be actually making the structures for objects.
