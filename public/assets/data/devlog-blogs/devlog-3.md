Now it's time to actually make the objects themselves that will be rendered, which are the meshes. A mesh would be comprised of a geometry and a material, inspired by Three.js. The geometry of a mesh is the shape and structure of the vertices, and honestly I have no idea how to do that yet, so my plan was to just make a `Geometry` class that can take in some points and render it out.

```
class Geometry {
private:
    std::vector<float> vertices;
public:
    Geometry();

    std::vector<float> getVertices() const;
    void appendVertices(int index, std::vector<float> _vertices);
    void removeVertices(int index, int length);
    void clearVertices();
};
```

In the class, I added some functions to edit the vertices, don't know how I would be using them later but it allows me to edit geometry.

Currently, there's still no abstraction on the vertices, it's just a standard flattened array of floats where each 3 floats are one vertex's `x`, `y` and `z`. Which is why I made the `Vector` class which stores all those 3 values. And `vertices` becomes:
```
std::vector<Vector> vertices;
```

Now that `Geometry` handles the shape, we have the `Material` class to handle the appearance:
```
class Material {
private:
public:
    Material();

    Color albedo;
};
```

For now, it just contains the color of the shape, and would add more features as we go. And of course, we need the `Color` class which has 4 parameters, `r`, `g`, `b`, `a`.

Finally, we have the `Mesh` class, which would tie both of them together!
```
class Mesh {
private:
    Geometry geometry;
    Material material;

    GLuint vbo = 0;
    GLuint vao = 0;
    GLuint shaderProgram = 0;

    void init();
public:
    Mesh();
    Mesh(Geometry _geometry, Material _material);

    void draw();
};
```

Simple enough, right? Now I put everything into `Mesh::Mesh()` for now and geometry and material would just be data. But I felt like I need to separate more, so for `Geometry::Geometry()` I did exactly the obvious thing (this was in `Mesh()` before, Geometry just passes the vertices data, but now geometry also parses it and adds it to the VBO):
```
Geometry::Geometry(const std::vector<Vector>& _vertices): vertices(_vertices) {
    glGenBuffers(1, &vbo);
    glGenVertexArrays(1, &vao);
    glBindVertexArray(vao);

    glBindBuffer(GL_ARRAY_BUFFER, vbo);
    glBufferData(GL_ARRAY_BUFFER, getVerticesFloat().size() * sizeof(float), getVerticesFloat().data(), GL_STATIC_DRAW);
    glVertexAttribPointer(0, 3, GL_FLOAT, GL_FALSE, 3 * sizeof(float), (void*)0);
    glEnableVertexAttribArray(0);
}
```

and also in `Material::Material()`, the shader program and shaders:
```
Material::Material(Color _albedo): albedo(_albedo) {
    GLuint vs = glCreateShader(GL_VERTEX_SHADER);
    const char* vsrc = R"(
        #version 410 core\n
        in vec3 pos;\n
        void main() {\n
            gl_Position = vec4(pos.x, pos.y, pos.z, 1.0);\n
        }
        )";
    glShaderSource(vs, 1, &vsrc, nullptr);
    glCompileShader(vs);

    GLuint fs = glCreateShader(GL_VERTEX_SHADER);
    const char* fsrc = R"(
        #version 410 core\n
        out vec4 frag_color;\n
        void main() {\n
            frag_color = vec4(57.0 / 255.0, 169.0 / 255.0, 1.0, 1.0);\n
        }
        )";
    glShaderSource(fs, 1, &fsrc, nullptr);
    glCompileShader(fs);

    shaderProgram = glCreateProgram();
    glAttachShader(shaderProgram, vs);
    glAttachShader(shaderProgram, fs);
    glLinkProgram(shaderProgram);
}
```

This is basically everything we need to put in the VBO, VAO and shader program to be ready for actually drawing it out, which is surprisingly quite simple.
```
void Geometry::draw() const {
    glBindVertexArray(vao);
    glDrawArrays(GL_TRIANGLES, 0, 3);
}
```

As you can see, I put it in `Geometry` because the variables are already there and its convenient and I just called it in `Mesh::draw()`. Which all of this I can put it in the renderer, and with this setup it should render a black triangle on a grey background.
```
std::vector<Vector> vertices = {
    Vector(-0.5f, -0.5f, 0.0f),
    Vector(0.5f, -0.5f, 0.0f),
    Vector(0.0f, 0.5f, 0.0f)
};

std::optional<Mesh> mesh;

void Renderer::update(float deltaTime) {
    mesh->draw();
}

void Renderer::init() {
    Geometry geometry(vertices);
    Material material(Color(1.0, 0.0, 0.0, 1.0));
    mesh = Mesh(geometry, material);
}

void Renderer::render() {
    glClearColor(G_APPPROP.getWindowBackgroundColor()[0],
        G_APPPROP.getWindowBackgroundColor()[1],
        G_APPPROP.getWindowBackgroundColor()[2],
        G_APPPROP.getWindowBackgroundColor()[3]);
    glClear(GL_COLOR_BUFFER_BIT);

    glUseProgram(shaderProgram);

    G_TIME.timeUpdate();

    update(G_TIME.getDeltaTime());

    SwapBuffers(G_APPPROP.getHDC());
}
```
![Black triangle on a grey background](/assets/images/devlog-images/img-d3-1.png "Black triangle on a grey background")

And that's it, but I learned that there can be multiple VBO and VAOs and I need to apply them to be used optimally, and I should also make shader program a different thing rather than being a part of `Material`. Which would be the focus on the next few devlogs!