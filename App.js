// App.js
import React, { useState, createContext, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Image,
  Modal,
  ScrollView,
  Button,
  Alert,
  StatusBar,
} from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";


/* ---------------------------
   Auth Context
   --------------------------- */
   const AuthContext = createContext();

   const AuthProvider = ({ children }) => {
     const [user, setUser] = useState(null); // null = not logged in
     const [users, setUsers] = useState([]); // store registered users
   
     const login = (username, password) => {
       const found = users.find(u => u.username === username && u.password === password);
       if (found) {
         setUser(found);
         return true;
       }
       return false;
     };
   
     const register = (username, password) => {
       if (users.find(u => u.username === username)) {
         return false; // already exists
       }
       const newUser = { username, password };
       setUsers([...users, newUser]);
       return true;
     };
   
     const logout = () => setUser(null);
   
     return (
       <AuthContext.Provider value={{ user, login, register, logout }}>
         {children}
       </AuthContext.Provider>
     );
   };
   
   const useAuth = () => useContext(AuthContext);
   
   

/* ---------------------------
   Posts Context (shared state)
   --------------------------- */
const PostsContext = createContext();

const initialPosts = {
  Food: [
    {
      id: "f1",
      title: "Mommy's Barbeque",
      description: "Yummy barbeque",
      images: [
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRt09tPLwa4rO2k_06g1WwKazuqfDuSCxJVaA&s",
      ],
      location: "Lapasan CDO",
      rating: 4,
      comments: ["Sarap!", "Good price"],
      favorite: false,
    },
    {
      id: "f2",
      title: "FasPecc",
      description: "Affordable home-cooked meals — perfect for students!",
      images: [
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSglJcbysi_CMTnvpp0EJYPY4qQeTYangAADA&s",
      ],
      location: "USTP CDO",
      rating: 4,
      comments: ["Sarap!", "Good price"],
      favorite: false,
    },
  ],
  Recipes: [
    {
      id: "r1",
      title: "Adobo Recipe",
      description: "Classic Filipino adobo — soy sauce, vinegar, garlic.",
      images: ["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTvStjaGwK0df3yShbWTVybGmaEW9_Au76aow&s"],
      location: "In your tummy",
      rating: 5,
      comments: ["My favorite!", "Perfect with rice."],
      favorite: false,
    },
  ],
  Community: [
    {
      id: "c1",
      title: "Cogon Night Market",
      description: "Local event this weekend — lots of grilled food!",
      images: ["https://strongradio.net/wp-content/uploads/2025/02/45frfr.webp"],
      location: "Cogon Market CDO",
      rating: 3,
      comments: ["Excited!", "I'll go!"],
      favorite: false,
    },
  ],
};

const PostsProvider = ({ children }) => {
  const [posts, setPosts] = useState(initialPosts);

  const addPost = (category, newPost) => {
    setPosts((prev) => ({
      ...prev,
      [category]: [newPost, ...(prev[category] || [])],
    }));
  };

  const updatePost = (category, id, updater) => {
    setPosts((prev) => ({
      ...prev,
      [category]: prev[category].map((p) => (p.id === id ? updater(p) : p)),
    }));
  };

  return (
    <PostsContext.Provider value={{ posts, addPost, updatePost }}>
      {children}
    </PostsContext.Provider>
  );
};

const usePosts = () => useContext(PostsContext);

/* ---------------------------
   Small UI pieces
   --------------------------- */
const PostCard = ({ post, onPress, onToggleFavorite }) => (
  <TouchableOpacity onPress={() => onPress(post)} style={styles.postCard}>
    {post.images?.length ? (
      <Image
        source={{ uri: `${post.images[0]}?w=800&q=60` }}
        style={styles.postThumb}
      />
    ) : null}
    <View style={{ paddingTop: 8 }}>
      <Text style={styles.cardTitle}>{post.title}</Text>
      <Text numberOfLines={2} style={styles.cardDescription}>
        {post.description}
      </Text>
      <Text style={styles.cardLocation}>📍 {post.location}</Text>
      <Text style={styles.metaText}>
        ⭐ {post.rating} • {post.comments?.length ?? 0} comments
      </Text>
      <TouchableOpacity
        onPress={onToggleFavorite}
        style={{ marginTop: 6, alignSelf: "flex-start" }}
      >
        <Text style={{ color: post.favorite ? "#f39c12" : "#bbb", fontWeight: "700" }}>
          {post.favorite ? "★ Favorite" : "☆ Add to Favorites"}
        </Text>
      </TouchableOpacity>
    </View>
  </TouchableOpacity>
);

/* ---------------------------
   Feed Screen
   --------------------------- */
const FeedScreen = ({ category, navigation }) => {
  const { posts, addPost, updatePost } = usePosts();
  const [createVisible, setCreateVisible] = useState(false);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [location, setLocation] = useState("");
  const [images, setImages] = useState([]);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [searchText, setSearchText] = useState("");
  const [filterRating, setFilterRating] = useState(0);

  const list = posts[category] ?? [];

  const handleAddImage = () => {
    if (newImageUrl.trim()) {
      setImages([...images, newImageUrl.trim()]);
      setNewImageUrl("");
    }
  };

  const handleCreate = () => {
    if (!title.trim() || !location.trim()) {
      Alert.alert("Please enter both title and location");
      return;
    }
    const newPost = {
      id: `${category}-${Date.now()}`,
      title: title.trim(),
      description: desc.trim(),
      images: images.length
        ? images
        : ["https://images.unsplash.com/photo-1540189549336-e6e99c3679fe"],
      location: location.trim(),
      rating: 0,
      comments: [],
      favorite: false,
    };
    addPost(category, newPost);
    setTitle("");
    setDesc("");
    setImages([]);
    setLocation("");
    setNewImageUrl("");
    setCreateVisible(false);
  };

  const toggleFavorite = (id) => {
    updatePost(category, id, (p) => ({ ...p, favorite: !p.favorite }));
  };

  // Search + filter + favorites on top
  const filteredList = list
    .filter((p) => p.title.toLowerCase().includes(searchText.toLowerCase()))
    .filter((p) => filterRating === 0 || p.rating === filterRating)
    .sort((a, b) => (b.favorite ? 1 : 0) - (a.favorite ? 1 : 0));

  return (
    <View style={styles.screenWrap}>
      <StatusBar barStyle="light-content" backgroundColor="#121212" />
      <TextInput
        placeholder="Search posts..."
        placeholderTextColor="#999"
        style={styles.inputDark}
        value={searchText}
        onChangeText={setSearchText}
      />
      <View style={{ flexDirection: "row", marginBottom: 8 }}>
        <Text style={{ color: "#fff", marginRight: 8, marginTop: 10 }}>Filter Rating:</Text>
        {[0, 1, 2, 3, 4, 5].map((r) => (
          <TouchableOpacity
            key={r}
            onPress={() => setFilterRating(r)}
            style={{
              paddingHorizontal: 10,
              paddingVertical: 6,
              marginRight: 6,
              borderRadius: 6,
              backgroundColor: filterRating === r ? "#4CAF50" : "#333",
            }}
          >
            <Text style={{ color: "#fff" }}>{r === 0 ? "All" : r}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredList}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 80 }}
        renderItem={({ item }) => (
          <PostCard
            post={item}
            onPress={(post) =>
              navigation.navigate("PostDetails", { category, id: post.id })
            }
            onToggleFavorite={() => toggleFavorite(item.id)}
          />
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No posts found.</Text>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setCreateVisible(true)}
        activeOpacity={0.9}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      {/* Create Modal */}
      <Modal
        visible={createVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setCreateVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Create {category} Post</Text>
            <TextInput
              placeholder="Title"
              placeholderTextColor="#999"
              style={styles.inputDark}
              value={title}
              onChangeText={setTitle}
            />
            <TextInput
              placeholder="Description"
              placeholderTextColor="#999"
              style={[styles.inputDark, { height: 80 }]}
              multiline
              value={desc}
              onChangeText={setDesc}
            />
            <TextInput
              placeholder="Location"
              placeholderTextColor="#999"
              style={styles.inputDark}
              value={location}
              onChangeText={setLocation}
            />

            {/* Add multiple images */}
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <TextInput
                placeholder="Image URL"
                placeholderTextColor="#999"
                style={[styles.inputDark, { flex: 1 }]}
                value={newImageUrl}
                onChangeText={setNewImageUrl}
              />
              <TouchableOpacity
                onPress={handleAddImage}
                style={styles.addImageButton}
                activeOpacity={0.8}
              >
                <Text style={{ color: "#fff", fontWeight: "700" }}>Add</Text>
              </TouchableOpacity>
            </View>

            <ScrollView horizontal style={{ marginVertical: 10 }}>
              {images.map((img, idx) => (
                <Image
                  key={idx}
                  source={{ uri: img }}
                  style={{ width: 60, height: 60, marginRight: 8, borderRadius: 6 }}
                />
              ))}
            </ScrollView>

            <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 8 }}>
              <Button title="Cancel" onPress={() => setCreateVisible(false)} />
              <Button title="Post" onPress={handleCreate} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

/* ---------------------------
   Post Details Screen
   --------------------------- */
const PostDetailsScreen = ({ route }) => {
  const { category, id } = route.params;
  const { posts, updatePost } = usePosts();
  const post = (posts[category] || []).find((p) => p.id === id);
  const [comment, setComment] = useState("");
  const [zoomVisible, setZoomVisible] = useState(false);
  const [zoomImage, setZoomImage] = useState(null);

  if (!post) return <View style={styles.container}><Text style={styles.notFound}>Post not found.</Text></View>;

  const addComment = () => {
    if (!comment.trim()) return;
    updatePost(category, id, (p) => ({ ...p, comments: [...(p.comments || []), comment.trim()] }));
    setComment("");
  };

  const setRating = (value) => {
    updatePost(category, id, (p) => ({ ...p, rating: value }));
  };

  const toggleFavorite = () => {
    updatePost(category, id, (p) => ({ ...p, favorite: !p.favorite }));
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.sectionTitle}>{post.title}</Text>
      <Text style={styles.cardLocation}>📍 {post.location}</Text>

      {/* multiple tappable images */}
      <ScrollView horizontal pagingEnabled style={{ marginVertical: 10 }}>
        {post.images.map((img, idx) => (
          <TouchableOpacity
            key={idx}
            onPress={() => {
              setZoomImage(img);
              setZoomVisible(true);
            }}
          >
            <Image source={{ uri: img }} style={styles.fullImage} />
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* zoom modal */}
      <Modal visible={zoomVisible} animationType="fade" onRequestClose={() => setZoomVisible(false)}>
        <View style={{ flex: 1, backgroundColor: "#000" }}>
          <TouchableOpacity style={{ position: "absolute", top: 40, right: 20, zIndex: 1 }} onPress={() => setZoomVisible(false)}>
            <Ionicons name="close-circle" size={36} color="#fff" />
          </TouchableOpacity>
          <ScrollView
            maximumZoomScale={3}
            minimumZoomScale={1}
            contentContainerStyle={{ flex: 1, justifyContent: "center", alignItems: "center" }}
          >
            <Image source={{ uri: zoomImage }} style={{ width: "100%", height: "100%", resizeMode: "contain" }} />
          </ScrollView>
        </View>
      </Modal>

      <Text style={styles.detailText}>{post.description}</Text>

      <TouchableOpacity onPress={toggleFavorite} style={{ marginVertical: 10 }}>
        <Text style={{ color: post.favorite ? "#f39c12" : "#bbb", fontWeight: "700", fontSize: 16 }}>
          {post.favorite ? "★ Favorited" : "☆ Add to Favorites"}
        </Text>
      </TouchableOpacity>

      <View style={{ marginTop: 12 }}>
        <Text style={styles.boldText}>Rating</Text>
        <View style={{ flexDirection: "row", marginTop: 6 }}>
          {[1, 2, 3, 4, 5].map((s) => (
            <TouchableOpacity key={s} onPress={() => setRating(s)} style={{ marginRight: 8 }}>
              <Text style={{ fontSize: 22, color: s <= (post.rating || 0) ? "#f1c40f" : "#666" }}>★</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={{ marginTop: 6, color: "#ddd" }}>Current: {post.rating}/5</Text>
      </View>

      <View style={{ marginTop: 16 }}>
        <Text style={styles.boldText}>Comments ({post.comments?.length || 0})</Text>
        {(post.comments || []).map((c, i) => (
          <Text key={i} style={styles.commentItem}>• {c}</Text>
        ))}

        <TextInput
          style={[styles.inputDark, { marginTop: 12 }]}
          placeholder="Add a comment..."
          placeholderTextColor="#999"
          value={comment}
          onChangeText={setComment}
        />
        <Button title="Post Comment" onPress={addComment} />
      </View>
    </ScrollView>
  );
};

const ProfileScreen = () => {
  const { user, logout } = useAuth();
  const navigation = useNavigation(); // ✅ get navigation object


  return (
    <ScrollView style={styles.container}>
      {/* Profile Header */}
      <View style={{ alignItems: "center", marginVertical: 20 }}>
        <Image
          source={{ uri: "https://i.pravatar.cc/150?img=12" }}
          style={{
            width: 100,
            height: 100,
            borderRadius: 50,
            marginBottom: 12,
            borderWidth: 3,
            borderColor: "#4CAF50",
          }}
        />
        <Text style={{ fontSize: 20, fontWeight: "700", color: "#fff" }}>
          {user?.username || "Guest"}
        </Text>
        <Text style={{ color: "#bbb", marginTop: 4 }}>
          Lover of local food & recipes 🍲
        </Text>
      </View>

      {/* Stats Section */}
      <View style={{ flexDirection: "row", justifyContent: "space-around", marginVertical: 20 }}>
        <View style={{ alignItems: "center" }}>
          <Text style={{ color: "#fff", fontSize: 18, fontWeight: "700" }}>12</Text>
          <Text style={{ color: "#bbb" }}>Posts</Text>
        </View>
        <View style={{ alignItems: "center" }}>
          <Text style={{ color: "#fff", fontSize: 18, fontWeight: "700" }}>5</Text>
          <Text style={{ color: "#bbb" }}>Favorites</Text>
        </View>
        <View style={{ alignItems: "center" }}>
          <Text style={{ color: "#fff", fontSize: 18, fontWeight: "700" }}>20</Text>
          <Text style={{ color: "#bbb" }}>Comments</Text>
        </View>
      </View>

      {/* About Me */}
      <View style={{ marginTop: 10, padding: 10, backgroundColor: "#1f1f1f", borderRadius: 10 }}>
        <Text style={{ color: "#fff", fontSize: 16, fontWeight: "700", marginBottom: 6 }}>
          About Me
        </Text>
        <Text style={{ color: "#ddd", lineHeight: 20 }}>
          Hi! I'm a food enthusiast from CDO 🍴 I love discovering hidden gems,
          trying affordable recipes, and sharing my foodie experiences.
        </Text>
      </View>

      {/* Settings / Options */}
      <View style={{ marginTop: 20 }}>
        <TouchableOpacity
          style={{ padding: 14, backgroundColor: "#1f1f1f", marginBottom: 10, borderRadius: 8 }}
        >
          <Text style={{ color: "#fff" }}>⚙️ Settings</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            padding: 14,
            backgroundColor: "#1f1f1f",
            marginBottom: 10,
            borderRadius: 8,
          }}
          onPress={() => navigation.replace("Login")} // ✅ works now
        >
          <Text style={{ color: "#fff" }}>📤 Log Out</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};


/* ---------------------------
   Favorites Screen
   --------------------------- */
const FavoritesScreen = ({ navigation }) => {
  const { posts, updatePost } = usePosts();

  const allFavorites = Object.keys(posts)
    .map((cat) => posts[cat].map((p) => ({ ...p, category: cat })))
    .flat()
    .filter((p) => p.favorite);

  const toggleFavorite = (post) => {
    updatePost(post.category, post.id, (p) => ({ ...p, favorite: !p.favorite }));
  };

  return (
    <View style={styles.screenWrap}>
      {allFavorites.length === 0 ? (
        <Text style={styles.emptyText}>No favorite posts yet.</Text>
      ) : (
        <FlatList
          data={allFavorites}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 12 }}
          renderItem={({ item }) => (
            <PostCard
              post={item}
              onPress={(post) =>
                navigation.navigate("PostDetails", { category: post.category, id: post.id })
              }
              onToggleFavorite={() => toggleFavorite(item)}
            />
          )}
        />
      )}
    </View>
  );
};

/* ---------------------------
   Login Screen
--------------------------- */
const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");

  const handleLogin = () => {
    if (email && password) {
      // ✅ Navigate to main app after login
      navigation.replace("Dishcovery");
    } else {
      alert("Please enter email & password");
    }
  };

  return (
    <View style={styles.authContainer}>
      <Text style={styles.authTitle}>Login to Dishcovery</Text>
      <TextInput
        placeholder="Email"
        placeholderTextColor="#999"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        placeholder="Password"
        placeholderTextColor="#999"
        style={styles.input}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <TouchableOpacity style={styles.authButton} onPress={handleLogin}>
        <Text style={styles.authButtonText}>Login</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("Register")}>
        <Text style={styles.authSwitchText}>
          Don’t have an account? Register
        </Text>
      </TouchableOpacity>
    </View>
  );
};

/* ---------------------------
   Register Screen
--------------------------- */
const RegisterScreen = ({ navigation }) => {
  const [username, setUsername] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");

  const handleRegister = () => {
    if (username && email && password) {
      alert("Registration successful!");
      navigation.replace("Login"); // ✅ Go back to Login after registration
    } else {
      alert("Please fill all fields");
    }
  };

  return (
    <View style={styles.authContainer}>
      <Text style={styles.authTitle}>Create a Dishcovery Account</Text>
      <TextInput
        placeholder="Username"
        placeholderTextColor="#999"
        style={styles.input}
        value={username}
        onChangeText={setUsername}
      />
      <TextInput
        placeholder="Email"
        placeholderTextColor="#999"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        placeholder="Password"
        placeholderTextColor="#999"
        style={styles.input}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <TouchableOpacity style={styles.authButton} onPress={handleRegister}>
        <Text style={styles.authButtonText}>Register</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("Login")}>
        <Text style={styles.authSwitchText}>
          Already have an account? Login
        </Text>
      </TouchableOpacity>
    </View>
  );
};

  
  

/* ---------------------------
   Navigation
   --------------------------- */
const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const Tabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerStyle: { backgroundColor: "#121212" },
      headerTintColor: "#fff",
      tabBarActiveTintColor: "#4CAF50",
      tabBarInactiveTintColor: "#aaa",
      tabBarStyle: { backgroundColor: "#121212", borderTopColor: "#222" },
      tabBarIcon: ({ color, size }) => {
        if (route.name === "Food") return <Ionicons name="restaurant" size={size} color={color} />;
        if (route.name === "Recipes") return <Ionicons name="book" size={size} color={color} />;
        if (route.name === "Community") return <Ionicons name="people" size={size} color={color} />;
        if (route.name === "Favorites") return <Ionicons name="star" size={size} color={color} />;
        return <Ionicons name="person" size={size} color={color} />;
      },
    })}
  >
    <Tab.Screen name="Food">
      {(props) => <FeedScreen {...props} category="Food" />}
    </Tab.Screen>
    <Tab.Screen name="Recipes">
      {(props) => <FeedScreen {...props} category="Recipes" />}
    </Tab.Screen>
    <Tab.Screen name="Community">
      {(props) => <FeedScreen {...props} category="Community" />}
    </Tab.Screen>
    <Tab.Screen name="Favorites" component={FavoritesScreen} />
    <Tab.Screen name="Profile" component={ProfileScreen} />
  </Tab.Navigator>
);

export default function App() {
  return (
    <AuthProvider>
      <PostsProvider>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="Dishcovery" component={Tabs} />
            <Stack.Screen
              name="PostDetails"
              component={PostDetailsScreen}
              options={{ headerShown: true, title: "Post Details", headerStyle: { backgroundColor: "#121212" }, headerTintColor: "#fff" }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </PostsProvider>
    </AuthProvider>
  );
}


/* ---------------------------
   Root Navigator (handles auth)
   --------------------------- */
const RootNavigator = () => {
  const { user } = useAuth();

  return (
    <Stack.Navigator>
      {user ? (
        <>
          <Stack.Screen name="Dishcovery" component={Tabs} options={{ headerShown: false }} />
          <Stack.Screen
            name="PostDetails"
            component={PostDetailsScreen}
            options={{ title: "Post Details", headerStyle: { backgroundColor: "#121212" }, headerTintColor: "#fff" }}
          />
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: false }} />
        </>
      )}
    </Stack.Navigator>
  );
};


/* ---------------------------
   Styles
   --------------------------- */
const styles = StyleSheet.create({
  screenWrap: { flex: 1, backgroundColor: "#121212" },
  container: { flex: 1, padding: 12, backgroundColor: "#121212" },
  sectionTitle: { fontSize: 20, fontWeight: "700", marginBottom: 8, color: "#fff" },
  notFound: { color: "#fff" },
  postCard: {
    backgroundColor: "#1f1f1f",
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOpacity: 0.6,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  postThumb: { width: "100%", height: 170, borderRadius: 10, marginBottom: 8 },
  cardTitle: { fontSize: 16, fontWeight: "700", color: "#fff" },
  cardDescription: { color: "#dcdcdc", marginTop: 6 },
  cardLocation: { fontStyle: "italic", color: "#aaa", marginTop: 6 },
  metaText: { marginTop: 6, color: "#bbb" },
  fullImage: { width: 300, height: 220, borderRadius: 8, marginRight: 10 },
  fab: { position: "absolute", right: 18, bottom: 26, width: 56, height: 56, borderRadius: 28, backgroundColor: "#4CAF50", justifyContent: "center", alignItems: "center", elevation: 10 },
  modalOverlay: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(0,0,0,0.6)" },
  modalBox: { width: "92%", backgroundColor: "#171717", padding: 16, borderRadius: 12, borderColor: "#222", borderWidth: 1 },
  modalTitle: { fontSize: 18, fontWeight: "700", color: "#fff", marginBottom: 8 },
  inputDark: { backgroundColor: "#222", color: "#fff", padding: 10, borderRadius: 8, marginBottom: 8 },
  addImageButton: { backgroundColor: "#4CAF50", paddingHorizontal: 12, paddingVertical: 10, borderRadius: 8, marginLeft: 8 },
  emptyText: { padding: 16, textAlign: "center", color: "#999" },
  sectionTitleLight: { fontSize: 18, color: "#fff" },
  detailText: { color: "#ddd", marginTop: 10, fontSize: 16 },
  boldText: { color: "#fff", fontWeight: "700" },
  commentItem: { paddingVertical: 6, color: "#ddd" },

  authContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#121212",
  },
  authTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 20,
  },
  input: {
    width: "100%",
    backgroundColor: "#1f1f1f",
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    color: "#fff",
  },
  authButton: {
    backgroundColor: "#4CAF50",
    padding: 12,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
    marginBottom: 10,
  },
  authButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  authSwitchText: {
    color: "#bbb",
    marginTop: 10,
  },
  
  
});
